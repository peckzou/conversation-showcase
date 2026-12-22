// Studio strips, a dark velvet bounce and a secondary reflection from the pavilion.
export function polish(m, c, shape) {
  const nacre = c === "*fff3e7",
    metal = c[0] === "@",
    stone = c[0] === "#";
  const glass = ["*df839f", "*e6e7ef", "*deb775"].includes(c);
  if (!(metal || stone || nacre || glass)) return;
  const kind = glass
    ? "glass"
    : nacre
      ? "pearl"
      : metal
        ? "metal"
        : c === "#f7fbff"
          ? "diamond"
          : shape === "egg"
            ? "cab"
            : "stone";
  m.customProgramCacheKey = () => kind;
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
 vec3 N=normalize(normal),V=normalize(vViewPosition),R=reflect(-V,N);
 float fres=pow(clamp(1.-dot(N,V),0.,1.),3.);
 float strip=pow(max(0.,1.-abs(R.x+.29*R.y+.43)),16.);
 float softbox=smoothstep(.66,.96,dot(R,normalize(vec3(.58,.32,.84))));
 float kick=pow(max(0.,dot(R,normalize(vec3(-.54,.66,.68)))),36.);
 float rim=pow(max(0.,1.-abs(R.y+.58)),14.);
 vec3 body=diffuseColor.rgb;
 float facet=.5+.5*sin(47.53*N.x+27.47*N.y+10.37*N.z);
 float flash=pow(facet,8.)*max(.0,.67+.55*sin(9.*R.x-4.*R.y));
 ` +
        {
          glass: `float inner=pow(1.-smoothstep(.0,.58,abs(R.x+.18)),2.);outgoingLight=body*(.47+.381*R.y+.35*abs(N.x)+.25*inner)+vec3(.13,.105,.125)+.32*strip+.228*softbox+1.22*kick+.17*rim+.33*fres;`,
          metal: `outgoingLight=outgoingLight*.36+body*(.115+.46*smoothstep(-.21,.48,R.y)+1.68*strip+1.32*softbox+.67*rim)+kick;`,
          pearl: `outgoingLight=vec3(.98,.876,.785)*(.55+.36*N.y)+vec3(.16,.18,.24)*fres+vec3(.92,.97,1.)*(.285*strip+kick+.28*rim+.61*softbox);`,
          diamond: `outgoingLight=vec3(.94,.963,1.)*(.067+facet*.94+.58*strip+softbox+flash*2.3+rim*.25+fres*.38);`,
          cab: `outgoingLight=body*(.34+1.22*abs(N.y)+.31*fres)+vec3(.85,.94,.89)*(.044+.24*strip+2.5*kick+.38*rim+.58*softbox+.11*fres);`,
          stone: `outgoingLight=body*(.29+.96*facet+.24*abs(R.y))+.16*body*rim+vec3(.99,.961,1.)*(.23*strip+flash*.69+.105*softbox+.119*fres+kick*.78);`,
        }[kind] +
        "\n#include <opaque_fragment>",
    );
  };
}
