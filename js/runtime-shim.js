/* Firestore-backed standalone runtime with a localStorage offline backup. */
(function(){
  var NS='eel_db_',subs={},bc=('BroadcastChannel' in window)?new BroadcastChannel('eel_db'):null,remote=null;
  function clone(v){return JSON.parse(JSON.stringify(v))}
  function setMode(mode,error){
    var message=error?String(error.message||error.code||error):'',previous=window.EEL_DB_STATUS;
    if(previous&&previous.mode===mode&&previous.error===message)return;
    window.EEL_DB_STATUS={mode:mode,error:message};
    window.dispatchEvent(new CustomEvent('eel-db-status',{detail:window.EEL_DB_STATUS}));
  }
  function read(key,fallback){
    try{return JSON.parse(localStorage.getItem(key)||JSON.stringify(fallback))}
    catch(e){setMode('local',e);return clone(fallback)}
  }
  function write(key,value){
    try{localStorage.setItem(key,JSON.stringify(value))}
    catch(e){setMode('local',e);throw e}
  }
  function load(n){return read(NS+n,{})}
  function pending(n){return read(NS+'pending_'+n,{})}
  function snapshot(o){
    return{docs:Object.keys(o).map(function(id){return{id:id,data:function(){return clone(o[id])}}})};
  }
  function fire(n){
    (subs[n]||[]).slice().forEach(function(cb){setTimeout(function(){cb(snapshot(load(n)))},0)});
  }
  function markPending(n,id,value){
    var p=pending(n);p[id]=clone(value);write(NS+'pending_'+n,p);
  }
  function clearPending(n,id){
    var p=pending(n);delete p[id];write(NS+'pending_'+n,p);
  }
  function saveRemote(n,id,value){
    if(!remote)return Promise.resolve();
    return remote.collection(n).doc(id).set(value).then(function(result){
      clearPending(n,id);setMode('firestore');return result;
    },function(error){
      setMode('local',error);console.error('Firestore write failed; keeping the local backup:',error);
      return{localFallback:true,error:error};
    });
  }
  try{
    if(window.firebase&&window.EEL_CONFIG&&window.EEL_CONFIG.firebase){
      if(!firebase.apps.length)firebase.initializeApp(window.EEL_CONFIG.firebase);
      remote=firebase.firestore();
      setMode('connecting');
    }else setMode('local');
  }catch(e){setMode('local',e)}
  if(window.claude&&window.claude.use)return;
  var db={collection:function(n){return{
    onSnapshot:function(cb,errorCb){
      var active=true,initialSent=false;(subs[n]=subs[n]||[]).push(cb);
      function emit(s){if(active){initialSent=true;cb(s)}}
      setTimeout(function(){
        var cached=load(n);
        if(active&&(!remote||Object.keys(cached).length))emit(snapshot(cached));
      },0);
      var unsub=remote&&remote.collection(n).onSnapshot(function(s){
        var local=load(n),remoteDocs={},p=pending(n);
        s.forEach(function(d){remoteDocs[d.id]=d.data()});
        Object.keys(local).forEach(function(id){
          if(!Object.prototype.hasOwnProperty.call(remoteDocs,id)&&!p[id])markPending(n,id,local[id]);
        });
        p=pending(n);
        var merged=Object.assign({},local,remoteDocs,p);
        write(NS+n,merged);setMode('firestore');emit(snapshot(merged));
        Object.keys(p).forEach(function(id){
          if(JSON.stringify(remoteDocs[id])!==JSON.stringify(p[id])){
            saveRemote(n,id,p[id]).catch(function(error){console.warn('Could not sync local backup to Firestore:',error)});
          }else clearPending(n,id);
        });
      },function(error){
        setMode('local',error);
        if(!initialSent)emit(snapshot(load(n)));
        if(errorCb)errorCb(error);
      });
      return function(){
        active=false;subs[n]=(subs[n]||[]).filter(function(x){return x!==cb});
        if(unsub)unsub();
      };
    },
    doc:function(id){return{set:function(value){
      var v=clone(value),o=load(n);o[id]=v;write(NS+n,o);markPending(n,id,v);fire(n);
      return saveRemote(n,id,v);
    }}}
  }}};
  var downloads={save:function(o){var b=o.data instanceof Blob?o.data:new Blob([o.data]),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=o.filename;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500);return Promise.resolve()}};
  var sample=function(){return Promise.reject(new Error('AI review needs the Claude platform or your own AI endpoint'))};
  if(bc)bc.onmessage=function(e){fire(e.data)};
  window.addEventListener('storage',function(e){if(e.key&&e.key.indexOf(NS)===0)fire(e.key.slice(NS.length))});
  window.claude={use:function(k){return Promise.resolve(k==='db'?db:k==='downloads'?downloads:k==='sample'?sample:null)}};
})();
