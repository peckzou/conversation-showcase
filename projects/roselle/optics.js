// View-space optics. Three supplies the opaque scene before these objects draw.
import * as T from "three";
const header = `
varying vec3 localPoint;
varying mat3 localView;
`;
const sampling = `
vec3 readScene(vec3 pos,vec2 spread,float lod){
 vec4 q=projectionMatrix*vec4(pos,1.);
 vec2 uv=clamp(.5+.5*q.xy/q.w,.005,.995);
 return vec3(textureLod(transmissionSamplerMap,uv-spread,lod).r,
             textureLod(transmissionSamplerMap,uv,lod).g,
             textureLod(transmissionSamplerMap,uv+spread,lod).b);
}
float stripLight(vec3 r){
 float a=abs(r.x+.23*r.y+.44),b=abs(r.x-.58);
 return (1.-smoothstep(.012,.066,a))*.71+(1.-smoothstep(.006,.021,b))*.84;
}
float reflection(vec3 r){
 return stripLight(r)*(.26+.74*smoothstep(-.66,.5,r.y))
 +2.1*pow(max(0.,dot(r,normalize(vec3(-.42,.52,.76)))),48.)
 +.58*pow(max(0.,dot(r,normalize(vec3(.62,.28,.71)))),18.)
 +.42*(1.-smoothstep(.01,.085,abs(r.y+.62)));
}
`;
const setup = `
 vec3 N=normalize(normal),I=-normalize(vViewPosition),R=reflect(I,N);
 float cosine=clamp(dot(-I,N),0.,1.);
 float f=.045+.955*pow(1.-cosine,5.);
 vec3 body=diffuseColor.rgb;
 mat3 toLocal=inverse(localView);
`;
const bottle = `
 vec3 ray=refract(I,N,1./1.515);
 // Approximate exit distance through the curved back wall in bottle coordinates.
 vec3 axes=AXES;
 vec3 p=(localPoint+vec3(0.,.047,0.))/axes;
 vec3 v=(toLocal*ray)/axes;
 float lengthInGlass=clamp(-2.*dot(p,v)/dot(v,v),.035,1.84*length(localView[0]));
 vec3 exitP=-vViewPosition+ray*lengthInGlass;
 vec3 n2=normalize(transpose(toLocal)*((p+v*lengthInGlass)/axes));
 vec3 ray2=refract(ray,-n2,1.515);
 float tir=1.-step(.01,length(ray2));
 vec3 exitRay=mix(ray2,reflect(ray,n2),tir);
 vec3 behind=readScene(exitP+exitRay*.35*length(localView[0]),N.xy*.0019,.48);
 float distanceInBottle=lengthInGlass/length(localView[0]);
 float liquidHeight=localPoint.y-.216;
 float filled=1.-smoothstep(-.012,.012,liquidHeight);
 float meniscus=1.-smoothstep(.002,.012,abs(liquidHeight+.012*length(p.xz)));
 vec3 absorption=exp(-distanceInBottle*(1.-body)*(.56+1.24*filled));
 behind=behind/(1.+1.58*behind);vec3 transmitted=(behind+.173+.15*max(0.,-N.y))*absorption;
 float rim=pow(1.-cosine,1.8);
 vec3 glow=body*(.17+filled*.158+.23*pow(abs(N.x),3.));
 float light=reflection(R)+.23*reflection(exitRay)+.12*meniscus;
 outgoingLight=mix(transmitted+glow,vec3(.064,.044,.082)+body*.22,.54*rim)
 +vec3(1.,.97,.94)*light*(.37+.46*f)+.19*rim+.053*min(totalSpecular,vec3(1.35));
`;
const cut = `
 vec3 ray=refract(I,N,1./INDEX);
 vec3 v=normalize(toLocal*ray);
 vec3 p=localPoint;
 // Trace the pavilion as the intersection of sixteen planes. Each facet
 // reflects in its own direction, including across the flat table.
 float t=32.;vec3 rear=vec3(0.,0.,-1.);
 for(int j=0;j<16;j++){
   float u=(float(j)+.5)*.39269908;
   vec3 side=vec3(cos(u),sin(u),-.98);
   float hit=(.97-dot(side,p))/max(dot(side,v),.0001);
   if(hit>.0001&&hit<t){t=hit;rear=normalize(side);}
 }
 vec3 backN=normalize(transpose(toLocal)*rear);
 vec3 bounce=reflect(ray,backN);
 vec3 secondary=reflect(bounce,normalize(backN+N*1.92));
 vec3 through=readScene(-vViewPosition+localView*(v*min(t,1.4)),ray.xy*.002,.7);
 float band=reflection(bounce)+.36*reflection(secondary);
 float facet=.5+.5*sin(15.*bounce.x-9.*bounce.y+4.*bounce.z);
 vec3 spectrum=vec3(reflection(normalize(bounce+.018*N)),reflection(bounce),reflection(normalize(bounce-.018*N)));
 vec3 filtered=pow(max(body,vec3(.018)),vec3(.71+.51*min(t,1.4)));
 vec3 core=(.145+.81*facet+.46*band)*filtered+(.14+.29*facet)*through*sqrt(body);
 outgoingLight=core+.49*spectrum+reflection(R)*(.32+.66*f)+.115*f;
`;
const dome = `
 vec3 ray=refract(I,N,1./1.58);
 vec3 localRay=normalize(toLocal*ray);
 vec3 hit=localPoint-localRay*2.*dot(localPoint,localRay);
 vec3 rear=normalize(transpose(toLocal)*hit);
 vec3 sky=readScene(-vViewPosition+localView*(hit-localPoint),.0015*N.xy,1.);
 float caustic=pow(max(0.,dot(-rear,normalize(vec3(.62,.49,.64)))),7.);
 float edge=pow(1.-cosine,1.7);
 outgoingLight=body*(.32+1.67*caustic+1.06*abs(N.y)+.52*edge)+.22*sky*sqrt(body)
 +vec3(.86,.995,1.)*(.03+.56*reflection(R)+.22*edge);
`;
export function optics(mat, c, shape) {
  const flacon = shape.startsWith("flacon");
  const cab = shape === "egg" || shape === "cabochon";
  const shader = flacon
    ? bottle.replace(
        "AXES",
        shape === "flacon2"
          ? "vec3(.61,.708,.322)"
          : shape === "flacon8"
            ? "vec3(.698,.691,.535)"
            : "vec3(.483,.691,.39)",
      )
    : cab
      ? dome
      : cut.replace("INDEX", c === "#f7fbff" ? "2.42" : "1.74");
  mat.transmission = 1;
  mat.metalness = 0;
  mat.roughness = 0.08;
  mat.side = T.FrontSide;
  mat.customProgramCacheKey = () => shape + c;
  mat.onBeforeCompile = (s) => {
    s.vertexShader =
      header +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nlocalPoint=position;localView=mat3(modelViewMatrix)*mat3(instanceMatrix);",
      );
    s.fragmentShader =
      header +
      s.fragmentShader
        .replace(
          "#include <transmission_pars_fragment>",
          "#include <transmission_pars_fragment>\n" + sampling,
        )
        .replace(
          "#include <transmission_fragment>",
          "material.transmissionAlpha=1.;",
        )
        .replace(
          "#include <opaque_fragment>",
          setup + shader + "\n#include <opaque_fragment>",
        );
  };
}
