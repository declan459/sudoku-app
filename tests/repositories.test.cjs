const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const code = fs.readFileSync(require('node:path').join(__dirname,'../app.js'),'utf8');
const manifest={name:'Example',packages:[
 {id:'test',name:'Test',version:'2',url:'./test.mobileconfig',type:'profile'},
 {id:'bad',name:'Bad',url:'javascript:alert(1)'},
 {id:'test',name:'Duplicate',url:'https://example.com'}
]};
const routes=new Map();
const requests=[];
const ctx=vm.createContext({URL,AbortController,setTimeout,clearTimeout,
 fetch:async(url,options)=>{
  requests.push(url);
  assert.equal(options.credentials,'omit');
  const result=routes.get(url);
  return {ok:!!result,status:result?200:404,url,json:async()=>result};
 }});
vm.runInContext(code.slice(code.indexOf('function secureURL'),code.indexOf('function addSource')),ctx);
const normalize=ctx.normalizeSource;
assert.equal(normalize('github.com/example/project.git/'),'https://github.com/example/project');
assert.equal(normalize('https://github.com/a/b/blob/main/repo.json'),'https://raw.githubusercontent.com/a/b/main/repo.json');
assert.equal(normalize('https://gitlab.com/group/sub/project/-/blob/main/data/repo.json'),'https://gitlab.com/group/sub/project/-/raw/main/data/repo.json');
assert.equal(normalize('https://example.github.io/project/repo.json'),'https://example.github.io/project/repo.json');
assert.throws(()=>normalize('http://example.com/repo.json'));
assert.throws(()=>normalize('https://user:pass@example.com/repo.json'));
routes.set('https://api.github.com/repos/example/project/contents/repo.json',{type:'file',download_url:'https://raw.githubusercontent.com/example/project/develop/repo.json'});
routes.set('https://raw.githubusercontent.com/example/project/develop/repo.json',manifest);
routes.set('https://gitlab.com/api/v4/projects/group%2Fsub%2Fproject',{default_branch:'stable'});
routes.set('https://gitlab.com/api/v4/projects/group%2Fsub%2Fproject/repository/files/repo.json/raw?ref=stable',manifest);
routes.set('https://gitlab.com/api/v4/projects/group%2Fsub%2Fproject/repository/files/data%2Frepo.json/raw?ref=main',manifest);
routes.set('https://gitlab.com/api/v4/projects/group%2Fsub%2Fproject/repository/files/data%2Frepo.json/raw?ref=feature%2Fcatalog',manifest);
routes.set('https://example.github.io/project/repo.json',manifest);
(async()=>{
 const github=await ctx.fetchRepo('https://github.com/example/project');
 assert.equal(github.packages.length,1);
 assert.equal(github.packages[0].url,'https://raw.githubusercontent.com/example/project/develop/test.mobileconfig');
 const explicit=await ctx.fetchRepo('https://github.com/example/project/blob/develop/repo.json');
 assert.equal(explicit.packages.length,1);
 const gitlab=await ctx.fetchRepo('https://gitlab.com/group/sub/project');
 assert.equal(gitlab.packages[0].url,'https://gitlab.com/group/sub/project/-/raw/stable/test.mobileconfig');
 const gitlabFile=await ctx.fetchRepo('https://gitlab.com/group/sub/project/-/blob/main/data/repo.json');
 assert.equal(gitlabFile.packages[0].url,'https://gitlab.com/group/sub/project/-/raw/main/data/test.mobileconfig');
 const slash=await ctx.fetchRepo('https://gitlab.com/group/sub/project/-/blob/feature/catalog/data/repo.json');
 assert.equal(slash.packages[0].url,'https://gitlab.com/group/sub/project/-/raw/feature%2Fcatalog/data/test.mobileconfig');
 const pages=await ctx.fetchRepo('https://example.github.io/project/repo.json');
 assert.equal(pages.packages[0].url,'https://example.github.io/project/test.mobileconfig');
 await assert.rejects(()=>ctx.fetchRepo('https://github.com/no/such'),/404/);
 routes.set('https://example.com/bad.json',{name:'Invalid'});
 await assert.rejects(()=>ctx.fetchRepo('https://example.com/bad.json'),/Invalid repository format/);
 const refreshed=await ctx.fetchRepo('https://github.com/example/project');
 assert.equal(refreshed.packages[0].id,github.packages[0].id);
 console.log('PASS: GitHub/GitLab default branches, explicit files, nested groups, slash ref, static feeds, invalid URLs/manifests, stable package IDs');
})().catch(e=>{console.error(e);process.exitCode=1});
