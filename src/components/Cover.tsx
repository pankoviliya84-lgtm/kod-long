export function Cover(){
 return <svg className="cover" viewBox="0 0 640 264" role="img" aria-label="Код долголетия">
 <defs>
 <linearGradient id="forest"><stop stopColor="#003735"/><stop offset="1" stopColor="#036057"/></linearGradient>
 <linearGradient id="dawn" x2="0" y2="1"><stop stopColor="#ffd3a1"/><stop offset=".32" stopColor="#ff8664"/><stop offset=".68" stopColor="#ffca81"/></linearGradient>
 <radialGradient id="haze"><stop stopColor="#ff9f56" stopOpacity=".75"/><stop offset="1" stopColor="#ffb167" stopOpacity="0"/></radialGradient>
 <linearGradient id="wave" x2=".12" y2="1"><stop stopColor="#92ffdd"/><stop offset=".18" stopColor="#19c9a1"/><stop offset=".67" stopColor="#007766"/><stop offset="1" stopColor="#004641"/></linearGradient>
 </defs>
 <rect width="640" height="264" fill="url(#forest)"/>
 <circle cx="488" cy="152" r="152" fill="url(#haze)"/>
 {[102,126,150].map(r=><circle key={r} cx="488" cy="152" r={r} fill="none" stroke="#ffe2b4" strokeOpacity=".24"/>)}
 <circle cx="488" cy="152" r="78" fill="url(#dawn)"/>
 <path fill="url(#wave)" d="M0 212Q100 154 253 206T510 177Q595 131 640 152V265H0Z"/>
 <path fill="url(#wave)" d="M0 244Q184 160 343 203T640 176V266H0Z"/>
 <path fill="url(#wave)" d="M0 225Q80 199 256 238T540 224Q590 209 640 215V266H0Z"/>
 <path fill="#fff1ce" d="M470 41l5 13 13 5-13 4-5 14-4-14-14-4 14-5zM574 74l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/>
 <text x="35" y="88" fill="#fff4dd" fontFamily="Georgia,serif" fontSize="68">Код<tspan x="35" dy="62" fontSize="61">долголетия</tspan></text>
 </svg>
}
