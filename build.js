const fs=require('fs');
const esbuild=require('esbuild');

fs.mkdirSync('public',{recursive:true});

// Bundle Speed Insights
esbuild.buildSync({
  entryPoints:['speed-insights.js'],
  bundle:true,
  outfile:'public/speed-insights.js',
  format:'iife',
  minify:true
});

for(const f of['manifest.json','sw.js','social.js','theme.js','theme.css'])fs.copyFileSync(f,'public/'+f);
const mark="<script>if('serviceWorker'";
let html=fs.readFileSync('index.html','utf8');
if(!html.includes(mark)||!html.includes('</style>'))throw new Error('marker missing');
html=html.replace('</style>',()=>'</style>\n<link rel="stylesheet" href="theme.css">');
html=html.replace(mark,()=>'<script src="speed-insights.js"></script>\n<script src="social.js"></script>\n<script src="theme.js"></script>\n'+mark);
fs.writeFileSync('public/index.html',html);
process.chdir('public');
require('./icons.js');
