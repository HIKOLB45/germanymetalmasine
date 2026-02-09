// ------------------------
// Настройки демо-графіка
// ------------------------
const PRICE_MIN = 100;
const PRICE_MAX = 130;
const FIX_DAYS = 3;
const UPDATE_INTERVAL_MS = 3000;

// ------------------------
// DOM елементи
// ------------------------
const priceEl = document.getElementById('current-price');
const statusEl = document.getElementById('price-status');
const openEl = document.getElementById('open-price');
const highEl = document.getElementById('high-price');
const lowEl = document.getElementById('low-price');
const volumeEl = document.getElementById('volume');

const themeBtn = document.getElementById('theme-toggle');
const langSelect = document.getElementById('language-select');
const chartTypeSelect = document.getElementById('chart-type');
const timeframeSelect = document.getElementById('timeframe');

const buyBtn = document.getElementById('buy-btn');
const sellBtn = document.getElementById('sell-btn');
const tipText = document.getElementById('tip-text');

// ------------------------
// Генерація даних
// ------------------------
function randomPrice(lastPrice) {
  let change = (Math.random()*4-2);
  let newPrice = lastPrice+change;
  if(newPrice>PRICE_MAX) newPrice=PRICE_MAX-Math.random();
  if(newPrice<PRICE_MIN) newPrice=PRICE_MIN+Math.random();
  return +newPrice.toFixed(2);
}

function randomVolume() { return Math.floor(500+Math.random()*5000); }

function generateFixedData() {
  let labels=[], data=[];
  let price=(PRICE_MIN+PRICE_MAX)/2;
  let start=new Date();
  for(let i=0;i<FIX_DAYS*24;i++){
    let hour=new Date(start.getTime()+i*3600000);
    labels.push(hour.toISOString().slice(0,13)+":00");
    price=randomPrice(price);
    data.push(price);
  }
  return {labels,data};
}

// ------------------------
// Ініціалізація графіка
// ------------------------
const ctx=document.getElementById('price-chart').getContext('2d');
let fixedData = generateFixedData();
let liveLabels=[], liveData=[], liveVolume=[];

let chartConfig = {
  type:'line',
  data:{labels:fixedData.labels,datasets:[{label:'Silver Price',data:fixedData.data,borderColor:'#2a8cff',backgroundColor:'rgba(42,140,255,0.3)',fill:true,pointRadius:0,borderWidth:2,tension:0.25}]},
  options:{
    responsive:true,
    interaction:{mode:'nearest',axis:'x',intersect:false},
    scales:{
      x:{type:'category',title:{display:true,text:'Date & Hour'}},
      y:{min:PRICE_MIN-10,max:PRICE_MAX+10,title:{display:true,text:'Price USD'}}
    },
    plugins:{legend:{display:true}}
  }
};
let priceChart = new Chart(ctx, chartConfig);

// ------------------------
// Оновлення ринку
// ------------------------
function updateMarket(prices){
  const open=prices[0], high=Math.max(...prices), low=Math.min(...prices), volume=randomVolume();
  openEl.textContent=`$${open.toFixed(2)}`;
  highEl.textContent=`$${high.toFixed(2)}`;
  lowEl.textContent=`$${low.toFixed(2)}`;
  volumeEl.textContent=volume.toLocaleString();
  priceEl.textContent=`$${prices[prices.length-1].toFixed(2)}`;
}

// ------------------------
// Живе оновлення графіка
// ------------------------
function startLive(){
  let lastTime=new Date(fixedData.labels[fixedData.labels.length-1]+":00");
  let prices=[...fixedData.data];
  updateMarket(prices);

  function addPoint(){
    const nextTime=new Date(lastTime.getTime()+3600000);
    lastTime=nextTime;
    const price=23.5+Math.random()*1;
    prices.push(price);
    liveLabels.push(nextTime.toISOString().slice(0,13)+":00");
    liveData.push(price);
    if(liveLabels.length>50){liveLabels.shift();liveData.shift();}
    priceChart.data.labels=fixedData.labels.concat(liveLabels);
    priceChart.data.datasets[0].data=prices.concat(liveData);
    priceChart.update();
    updateMarket(prices.concat(liveData));
  }
  addPoint();
  setInterval(addPoint,UPDATE_INTERVAL_MS);
}

// ------------------------
// Кнопки теми, мови, типу графіка, таймфрейму
// ------------------------
themeBtn.addEventListener('click',()=>{document.body.classList.toggle('dark');themeBtn.textContent=document.body.classList.contains('dark')?'Light Mode':'Dark Mode';});
langSelect.addEventListener('change',()=>{tipText.textContent={'en':'Follow trends','de':'Folgen Sie den Trends','ua':'Слідкуйте за трендами'}[langSelect.value];});
chartTypeSelect.addEventListener('change',()=>{priceChart.config.type=chartTypeSelect.value;priceChart.update();});
timeframeSelect.addEventListener('change',()=>{/* для демо можна ігнорувати або змінювати крок даних */});

// ------------------------
// Кнопки Buy/Sell
// ------------------------
buyBtn.addEventListener('click',()=>{alert('Buy order executed!');});
sellBtn.addEventListener('click',()=>{alert('Sell order executed!');});

// ------------------------
// Старт програми
// ------------------------
window.onload=function(){
  startLive();
}
