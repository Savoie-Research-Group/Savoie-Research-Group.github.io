const only=process.env.BROWSERS?.split(',');
module.exports={testDir:'.',fullyParallel:true,workers:4,timeout:60000,reporter:'line',use:{baseURL:process.env.SITE||'http://127.0.0.1:8123',viewport:{width:1440,height:900},ignoreHTTPSErrors:true,...(process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY,bypass:'127.0.0.1,localhost'}}:{})},
 projects:[{name:'chrome',use:{browserName:'chromium'}},{name:'edge',use:{browserName:'chromium',channel:'msedge'}},{name:'safari',use:{browserName:'webkit'}},{name:'firefox',use:{browserName:'firefox'}}].filter(p=>!only||only.includes(p.name))};
