let adsOn = false;
window.toggleAds = () => {
  adsOn = !adsOn;
  document.getElementById('adsStatus').innerText = adsOn ? 'ON' : 'OFF';
  document.getElementById('adsBox').style.display = adsOn ? 'block' : 'none';
  if(adsOn) alert('AdSense চালু হইছে। এখন বিজ্ঞাপন দেখাবে, Google অনুমতি দিলে টাকা আসবে।');
  else alert('AdSense বন্ধ হইছে।');
};