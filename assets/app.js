(function(){var b=document.getElementById('share');if(!b)return;b.addEventListener('click',function(){var d={title:'Luciano Ortubé Flores · CERICE 360',url:location.href};
if(navigator.share){navigator.share(d).catch(function(){});return}
if(navigator.clipboard)navigator.clipboard.writeText(location.href).then(function(){b.textContent='Enlace copiado';b.classList.add('ok')})})})();
