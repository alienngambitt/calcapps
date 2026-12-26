const fs=require('fs');
fs.mkdirSync('public',{recursive:true});
for(const f of['manifest.json','sw.js','social.js'])fs.copyFileSync(f,'public/'+f);
const mark="<script>if('serviceWorker'";
const html=fs.readFileSync('index.html','utf8');
if(!html.includes(mark))throw new Error('marker missing');
fs.writeFileSync('public/index.html',html.replace(mark,()=>'<script src="social.js"></script>\n'+mark));
process.chdir('public');
require('./icons.js');
