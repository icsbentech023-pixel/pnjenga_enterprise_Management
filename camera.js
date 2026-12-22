// Runs on YOUR web page (not in Apps Script). Opens the camera over the app and sends the photo back to Data Entry.
(function(){
  var stream=null, box=null;
  function close(){ if(stream)stream.getTracks().forEach(function(t){t.stop()}); stream=null; if(box)box.remove(); box=null; }
  window.addEventListener('message',function(e){
    if(!/\.googleusercontent\.com$/.test(e.origin)||!e.data||e.data.CAPTAINCamera!=='open')return;
    var app=e.source, origin=e.origin;
    function reply(m){app.postMessage(m,origin)}
    reply({CAPTAINCameraAck:true});
    close();
    box=document.createElement('div');
    box.style.cssText='position:fixed;inset:0;z-index:99999;background:#000;display:flex;flex-direction:column';
    box.innerHTML='<video playsinline muted autoplay style="flex:1;min-height:0;width:100%;object-fit:contain"></video>'+
      '<div style="display:flex;gap:12px;padding:16px"><button type="button" style="flex:1;padding:16px;font-size:18px">Capture</button>'+
      '<button type="button" style="flex:1;padding:16px;font-size:18px">Cancel</button></div>';
    document.body.appendChild(box);
    var mine=box, v=box.querySelector('video'), b=box.querySelectorAll('button');
    b[1].onclick=function(){close();reply({CAPTAINCameraClosed:'cancelled'})};
    b[0].onclick=function(){
      if(!v.videoWidth)return;
      var s=Math.min(1,1280/Math.max(v.videoWidth,v.videoHeight)), c=document.createElement('canvas');
      c.width=Math.round(v.videoWidth*s); c.height=Math.round(v.videoHeight*s);
      c.getContext('2d').drawImage(v,0,0,c.width,c.height);
      var photo=c.toDataURL('image/jpeg',0.8); close(); reply({CAPTAINPhoto:photo});
    };
    function fail(err){close();reply({CAPTAINCameraClosed:(err&&err.name)||'not supported'})}
    if(!navigator.mediaDevices)return fail();
    navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280}},audio:false}).then(function(st){
      if(box!==mine){st.getTracks().forEach(function(t){t.stop()});return}
      stream=st; v.srcObject=st;
    }).catch(fail);
  });
})();
