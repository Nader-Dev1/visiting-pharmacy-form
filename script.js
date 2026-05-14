const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxq-3tQlqsZJdDjnwVHrxScuQ3DPuOYGPcP2qPxehvwrjaZuMH0TA34oggNO3yvJPGoAw/exec";

const INTEREST_LABELS = {

  1:'ضعيف جداً',
  2:'ضعيف',
  3:'متوسط',
  4:'جيد',
  5:'ممتاز'

};

let selectedInterest = 0;

let currentLocation = {

  lat:'',
  lng:'',
  maps:''

};

let isSubmitting = false;

document.getElementById('visit-date').value =
new Date().toISOString().split('T')[0];

function setInterest(val){

  selectedInterest = val;

  document.querySelectorAll('.star').forEach((btn,index)=>{

    btn.classList.toggle('active',index < val);

  });

}

function showToast(msg){

  const toast = document.getElementById('toast');

  toast.innerText = msg;

  toast.style.display = 'block';

  setTimeout(()=>{

    toast.style.display = 'none';

  },3000);

}

async function getLocation(){

  return new Promise((resolve)=>{

    if(!navigator.geolocation){

      resolve(null);
      return;

    }

    navigator.geolocation.getCurrentPosition(

      (position)=>{

        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        currentLocation = {

          lat,
          lng,
          maps:`https://maps.google.com/?q=${lat},${lng}`

        };

        resolve(currentLocation);

      },

      ()=>{

        resolve(null);

      },

      {

        enableHighAccuracy:true,
        timeout:10000

      }

    );

  });

}

function validateForm(){

  let valid = true;

  const required = [

    'pharmacy',
    'region',
    'district',
    'contact'

  ];

  required.forEach(id=>{

    const el = document.getElementById(id);

    el.classList.remove('error');

    if(!el.value.trim()){

      el.classList.add('error');

      valid = false;

    }

  });

  if(!selectedInterest){

    showToast('⚠️ حدد درجة الاهتمام');

    valid = false;

  }

  return valid;

}

async function submitForm(){

  if(isSubmitting) return;

  if(!validateForm()) return;

  isSubmitting = true;

  const btn = document.getElementById('submit-btn');

  btn.disabled = true;

  btn.innerHTML = '⏳ جاري الحفظ...';

  showToast('📍 جاري تحديد الموقع...');

  await getLocation();

  const record = {

    pharmacy:document.getElementById('pharmacy').value.trim(),

    region:document.getElementById('region').value,

    district:document.getElementById('district').value.trim(),

    contact:document.getElementById('contact').value.trim(),

    phone:document.getElementById('phone').value.trim(),

    brands:document.getElementById('brands').value.trim(),

    interest:selectedInterest,

    interestLabel:INTEREST_LABELS[selectedInterest],

    visitDate:document.getElementById('visit-date').value,

    notes:document.getElementById('notes').value.trim(),

    latitude:currentLocation.lat,

    longitude:currentLocation.lng,

    maps:currentLocation.maps

  };

  try{

    await fetch(SCRIPT_URL, {

      method:'POST',

      mode:'no-cors',

      headers:{
        'Content-Type':'text/plain;charset=utf-8'
      },

      body:JSON.stringify(record)

    });

    showToast('✅ تم حفظ الزيارة بنجاح');

    document.querySelectorAll('input, textarea').forEach(el=>{

      if(el.type !== 'date'){

        el.value = '';

      }

    });

    document.getElementById('region').value = '';

    selectedInterest = 0;

    document.querySelectorAll('.star').forEach(btn=>{

      btn.classList.remove('active');

    });

  }catch(err){

    console.error(err);

    showToast('❌ فشل الاتصال');

  }

  btn.disabled = false;

  btn.innerHTML = '✅ حفظ الزيارة';

  isSubmitting = false;

}