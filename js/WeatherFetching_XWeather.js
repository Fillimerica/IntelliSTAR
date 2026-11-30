// Forecast Weather Provider Module
// Xweather
// API Key is Required, Free Key is Available with limited requests per month.

// Imports
import { getLocalHour, AlertFormat, VFormat } from './WeatherData_Common.js';

// Module level variables.
var longitude;
var latitude;

// Module level units. Configured in getWeatherOpenMeteo
var windSpeedUnit;
var temperatureUnit;
var precipitationUnit;

// Variables used to configure the API endpoint (see documentation)
var urlBase;
var urlSuffix;
const urlHeader= new Headers();

function setXWeatherUrl() {
  // If an API key is not provided in the common_configuration.js module and the emulator
  // is running in "demonstration mode" on github.io, attempt to use an alternate url
  // which is a proxy to the XWeather API with an embedded API key.
  if (CONFIG.forecastAPIKey) {
    // Need to split the entered key into 2 components, client_id & client_secret which should be separated
    // by a single underscore.
    const xwKeyElements=CONFIG.forecastAPIKey.split("_");
    urlBase=`http://data.api.xweather.com`;
    urlSuffix=`&client_id=${xwKeyElements[0]}&client_secret=${xwKeyElements[1]}`;
    urlHeader.append('Content-Type', 'application/json');
  } else {
    urlBase=`https://wapi.imagemaster.org`;
    urlSuffix=``;
    urlHeader.append('Content-Type', 'application/json');
    urlHeader.append('BAPI', 'XWEATHER');
  }
}
// NWS Icon Code Table
// Each line represents a single code and is pipe separated values. Columns/Object Properties:
// Code | DayIcon | DayDesc | DayDescNarr | NightIcon | NightDesc | NightDescNarr
const nwsCodeRaw=`
xxx|44|Undefined|Undefined NWS Day Code|44|Undefined|Undefined NWS Night Code
skc|32|Sunny|Sunny Skies|31|Clear|Clear Skies
few|34|Fair|Mostly Sunny Skies|33|Fair|Mostly Clear Skies
sct|30|Partly Cloudy|Partly Cloudy Skies|29|Partly Cloudy|Partly Cloudy Skies
bkn|28|Mostly Cloudy|Mostly Cloudy Skies|27|Mostly Cloudy Skies
ovc|26|Overcast|Overcast Skies|26|Overcast|Overcast Skies
rain|11|Rain|Rain in the Vacinity|11|Rain|Rain in the Vacinity
rain_showers|39|Showers|Showers in the Vacinity|45|Showers|Showers in the Vacinity
rain_showers_hi|40|Heavy Rain|Heavy Rain|40|Heavy Rain|Heavy Rain
tsra| 4|Thunderstorms|Thuderstorms in the Vacinity| 4|Thunderstorms|Thuderstorms in the Vacinity
tsra_sct|38|Scattered Thunderstorms|Scattered Thuderstorms|47|Scattered Thunderstorms|Scattered Thuderstorms
tsra_hi|37|Strong Thuderstorms|Strong Thuderstorms in the Area|47|Strong Thuderstorms|Strong Thuderstorms in the Area
snow|16|Snow|Moderate Snow|16|Snow|Moderate Snow
blizzard|43|Blizzard|Blizzard Conditions|43|Blizzard|Blizzard Conditions
rain_snow| 5|Rain Snow Mix|Rain/Snow Mix| 5|Rain Snow Mix|Rain/Snow Mix
rain_sleet| 6|Rain Sleet Mix|Rain/Sleet Mix| 6|Rain Sleet Mix|Rain/Sleet Mix
snow_sleet| 7|Wintry Mix|Wintry Mix| 7|Wintry Mix|Wintry Mix
fzra|10|Freezing Rain|Freezing Rain|10|Freezing Rain|Freezing Rain
rain_fzra|10|Rain Freezing Rain|Rain Freezing Rain Mix|10|Rain Freezing Rain|Rain Freezing Rain Mix
snow_fzra| 7|Freezing Rain/Snow|Freezing Rain and Snow Mix| 7|Freezing Rain/Snow|Freezing Rain and Snow Mix
sleet|18|Sleet|Sleet|18|Sleet|Sleet
fog|20|Fog|Foggy Conditions Prevail|20|Fog|Foggy Conditions Prevail
haze|21|Haze|Hazy Conditions Prevail|21|Haze|Hazy Conditions Prevail
smoke|22|Smoke|Smokey Conditions Prevail|22|Smoke|Smokey Conditions Prevail
dust|19|Dust/Sandstorm|Blowing Dust/Sandstorm|19|Dust/Sandstorm|Blowing Dust/Sandstorm
tornado| 0|Tornado|Tornado Warning|00|Tornado|Tornado Warning
tropical_storm| 1|Tropical Storm|Tropical Storm Warning| 1|Tropical Storm|Tropical Storm Warning
hurricane| 2|Hurricane|Hurricane Warning| 2|Hurricane|Hurricane Warning
hot|36|Very Hot|Unseasonably Hot|36|Very Hot|Unseasonably Hot
cold|25|Frigid|Unseasonably Cold|25|Frigid|Unseasonably Cold
fzdriz| 8|Freezing Drizzle|Freezing Drizzle| 8|Freezing Drizzle|Freezing Drizzle
snow_flurries|13|Snow Flurries|Snow Flurries|13|Snow Flurries|Snow Flurries
snow_shwrsct|41|Scattered Snow Showers|Scattered Snow Showers|46|Scattered Snow Showers|Scattered Snow Showers
snow_shwr|14|Snow Showers|Snow Showers|14|Snow Showers|Snow Showers
snow_heavy|42|Heavy Snow|Heavy Snow|42|Heavy Snow|Heavy Snow
drizzle| 9|Drizzle|Drizzle| 9|Drizzle|Drizzle
rain_sct|37|Isolated Rain|Isolated Rain|45|Isolated Rain|Isolated Rain
breezy|23|Breezy|Breezy Conditions|23|Breezy|Breezy Conditions
windy|24|Windy|Windy Conditions|24|Windy|Windy Conditions

`
const nwsCodeArray = nwsCodeRaw.trim().split('\n').map(row => { 
  const [code,DayIcon,DayDesc,DayDescNarr,NightIcon,NightDesc,NightDescNarr] = row.split('|').map(cell => cell.trim());
  return { code, DayIcon,DayDesc,DayDescNarr,NightIcon,NightDesc,NightDescNarr};
});

function getnwsCode(nwsCodeVal) {
  // This function searches for the provided nwsCode Value. If one is found, the corresponding nwsCode Object is returned.
  // If more than one is found, a random one is returned for variety.
  // If no match is found, then entry #0 is returned as the default error condition.

  const nwsSelGrp=nwsCodeArray.reduce((matches, skyCond, index) => {
    if (skyCond.code==nwsCodeVal) matches.push(index); return matches;},[]);

  let tSelector=0;
  if (nwsSelGrp.length==0) {
    nwsSelGrp.push(0);
  } else if (nwsSelGrp.length>1) {
    tSelector=Math.floor(Math.random() * nwsSelGrp.length);
  } 
  return nwsCodeArray[nwsSelGrp[tSelector]];
}

function mapNWSTextToNWSCode(shortForecast) {
  // This function attempts to interpret the nws short forecast string and 
  // returns the corresponding nwsCode to be used in the sky condition lookup.

  if (typeof shortForecast == "string") {
    const text = (shortForecast || '').split(/\bthen\b/i);
 
    // Severe & Convective
    if (/\b(tornado|funnel)\b/i.test(text)) return 'tornado';
    if (/\bhurricane\b/i.test(text)) return 'hurricane';
    if (/\btropical storm\b/i.test(text)) return 'tropical_storm';
    if (/\b(isolated|slight chance).*(thunderstorm|t-storm)\b/i.test(text)) return 'tsra_hi';
    if (/\b(scattered|chance).*(thunderstorm|t-storm)\b/i.test(text)) return 'tsra_sct';
    if (/\b(thunderstorm|t-storm|thunder)\b/i.test(text)) return 'tsra';

    // Winter Precipitation
    if (/\bblizzard\b/i.test(text)) return 'blizzard';
    if (/\bfreezing drizzle\b/i.test(text)) return 'fzdriz';
    if (/\bfreezing rain\b/i.test(text)) return 'fzra';
    if (/\brain and snow\b/i.test(text)) return 'rain_snow';
    if (/\brain and sleet\b/i.test(text)) return 'rain_sleet';
    if (/\bwintry mix\b/i.test(text)) return 'snow_sleet';
    if (/\b(sleet|ice pellets)\b/i.test(text)) return 'sleet';
    if (/\bflurries\b/i.test(text)) return 'snow_flurries';
    if (/\b(scattered|chance).*snow showers\b/i.test(text)) return 'snow_shwrsct'
    if (/\bsnow showers\b/i.test(text)) return 'snow_shwr';
    if (/\bheavy snow\b/i.test(text)) return 'snow_heavy';
    if (/\b(snow|blowing snow)\b/i.test(text)) return 'snow';

    // Liquid Precipitation
    if (/\bdrizzle\b/i.test(text)) return 'drizzle';
    if (/\bheavy rain\b/i.test(text)) return 'rain_showers_hi';
    if (/\b(scattered|chance|isolated).*(showers|rain)\b/i.test(text)) return 'rain_sct';
    if (/\bshowers\b/i.test(text)) return 'rain_showers';
    if (/\brain\b/i.test(text)) return 'rain';

    // Obstructions & Wind
    if (/\b(fog|mist)\b/i.test(text)) return 'fog';
    if (/\bhaze\b/i.test(text)) return 'haze';
    if (/\bsmoke\b/i.test(text)) return 'smoke';
    if (/\bdust\b/i.test(text)) return 'dust';
    if (/\b(windy|blustery|gale)\b/i.test(text)) return 'windy';
    if (/\bbreezy\b/i.test(text)) return 'breezy';

    // Sky Cover
    if (/\b(overcast|cloudy)\b/i.test(text) && !/\b(partly|mostly)\b/i.test(text)) return 'ovc';
    if (/\bmostly cloudy\b/i.test(text)) return 'bkn';
    if (/\b(partly sunny|partly cloudy)\b/i.test(text)) return 'sct';
    if (/\b(a few clouds|mostly sunny|mostly clear|fair)\b/i.test(text)) return 'few';
    if (/\b(sunny|clear)\b/i.test(text)) return 'skc';
  }
  return 'xxx'; // TWC Not Available (N/A)
}

function getNWSCodeFromDesc(shortFcst) {
  // This function extracts the nws sky condition code from the provided descriptive text.
  // Returns the corresponding nwsCode object from the nwsCode table above.
  const nwsCode=mapNWSTextToNWSCode(shortFcst);
  
  // Return the cross-referenced code object.
  return getnwsCode(nwsCode);
}

async function fetchAPIData(urlStr) {
  // This function fetches the data from the API and
  // performs simple error checking before returning the result.

  const response = await fetch(urlStr,
    { method: 'GET', headers: urlHeader }
  );

  if (response.status !== 200) {
    console.log(`HTTP error! Status: ${response.status} from call to url: ${urlStr}`);
    throw new Error(`HTTP error! Status: ${response.status} from call to url: ${urlStr}`);
  }
  const rootData = await response.json();

  return rootData;
}

function buildNarrative(forecastData,perIdx,fType) {
  // This function builds the weather narration from the forecast Data using the following rules:
  // Sentence 1: Forecast conditions comes from weather variable.
  // Sentence 2: Temperature highs or lows day/night.
  // Sentence 3: Winds.
  // Rules: Calculate the maximum wind speed and categorize as follows:
  // 0=Calm, <5=Light & Variable, otherwise report low to high at the average direction.
  // If reporting wind speeds, then also report the max gusts if they are greater than the max winds.

  let fullNarr="";
  let sTemp;

  // S1: Start
  if (forecastData[perIdx].weather != "") {
    fullNarr+=forecastData[perIdx].weather
  } else {
    fullNarr+=forecastData[perIdx].weatherPrimary
  }
  fullNarr+='.\n';

  switch (fType) {
    case "DAY": {
      // S2: Temperature
      // Normal day temp progression.
      if (temperatureUnit=='fahrenheit') {
        sTemp=Math.round(forecastData[perIdx].maxTempF);  
      } else {
        sTemp=Math.round(forecastData[perIdx].maxTempC);  
      }
      fullNarr+=`High of ${sTemp} degrees`;
      fullNarr+='.\n';
      break;
    }
    case "NIGHT": {
      // S2: Temperature
      // Normal night temp progression.
      if (temperatureUnit=='fahrenheit') {
        sTemp=Math.round(forecastData[perIdx].minTempF);  
      } else {
        sTemp=Math.round(forecastData[perIdx].minTempC);  
      }
      fullNarr+=`Low of ${sTemp} degrees`;
      fullNarr+='.\n';
      break;
    }
  }
  // Winds are common to both day & night
  // Sentence 3: Winds
  let windMax;
  let windMin;
  let windGustsMax;
  if (windSpeedUnit=='mph') {
    windMax=Math.round(forecastData[perIdx].windSpeedMaxMPH);
    windMin=Math.round(forecastData[perIdx].windSpeedMinMPH);
    windGustsMax=Math.round(forecastData[perIdx].windGustMPH);
  } else {
    windMax=Math.round(forecastData[perIdx].windSpeedMaxKPH);
    windMin=Math.round(forecastData[perIdx].windSpeedMinKPH);
    windGustsMax=Math.round(forecastData[perIdx].windGustKPH);
  }

  if (windMax<1) {
    // Consider this as calm.
    fullNarr+=`Winds are calm`
  } else if (windMax<5) {
    // Consider this as light and variable.
    fullNarr+=`Winds light and variable`
  } else {
    // The winds are strong enough to report.
    if (windMax==windMin) {
      fullNarr+=`Winds ${forecastData[perIdx].windDir} at ${windMin} `;
    } else {
      fullNarr+=`Winds ${forecastData[perIdx].windDir} at ${windMin} to ${windMax} `;
    }
    // Add the correct units identifier.
    fullNarr+=windSpeedUnit;
    // See if there are gusts.
    if (windGustsMax>(windMax+5)) {
      fullNarr+=` gusting to ${windGustsMax} `
      // Add the correct units identifier.
      fullNarr+=windSpeedUnit;
    }
  }
  fullNarr+='.\n';

  return fullNarr;
}

// XWeather supports alerts worldwide from a number of agencies.
async function fetchXWAlerts(){
  let alertCrawl = "";
  let alertCSec = "";
  let alertText = "";
  let alertCount = 0;

  Weather.alertsActive = 0;
  // Only fetch alerts if the global setting allows, 
  if (CONFIG.alertsEnabled) {
    const queryParams = new URLSearchParams({limit: 5});
    const rootData = await fetchAPIData(`${urlBase}/alerts/${latitude},${longitude}?${queryParams.toString()}`);
    const numAlerts=rootData.response.length;

    if (numAlerts >0) {
      for(let i=0; i<numAlerts; i++) {
        const aData=rootData.response[i].details;
        alertText=AlertFormat(`<b>${aData.name}</b><br>${aData.body}`).replace(/\n/g," ");
        // Initialize a new AlertObj object.
        Weather.alerts[alertCount] = new Weather.AlertObj;
        // Compute a non-narration alert display time, based roughly on the length of the alert.
        Weather.alerts[alertCount].duration = 5000+(40*alertText.length); // default minimum display duration (used if not narrating)
        Weather.alerts[alertCount].dispText = alertText;
        // Set the crawl to be a constant string with all the newlines removed.
        alertCSec = AlertFormat(`${aData.name}. ${aData.body}`).replace(/\n/g," ");
        // define the spoken alert text with expanded terms so the pronunciation is correct.
        Weather.alerts[alertCount].speechText=VFormat(alertCSec);
        alertCrawl = alertCrawl + " " + alertCSec;
        alertCount++; // After the new object has been created, update the total alert counter.
      }
      if(alertCrawl != ""){
        CONFIG.crawl = alertCrawl;
      }
      Weather.alertsActive = alertCount;
    }
  }
}

async function fetchWeatherCurrent() {
  // XWeather Query for Current Conditions (and a slight look-back for pressure to calculate a simple trend).

  const queryParams = new URLSearchParams({
    from: -3,
    to: `now`,
    filter: `15min`
  });

  const rootData = await fetchAPIData(`${urlBase}/conditions/${latitude},${longitude}?${queryParams.toString()}`);

  // CURRENT CONDITIONS
  const obsLimit=12;
  let currentData;
  let i;

  // Group 1: Temperature, dew point, and humidity.
  // Define n/a defaults.
  Weather.currentTemperature='n/a';
  Weather.dewPoint='n/a';
  Weather.humidity='n/a';
  for (i=0; i<obsLimit; i++) {
    currentData=rootData.response[0].periods[i];
    if (temperatureUnit=='fahrenheit') {
      if (currentData.tempF != null && currentData.dewpointF != null && currentData.humidity != null) {
        Weather.currentTemperature = Math.round(currentData.tempF);
        Weather.dewPoint = Math.round(currentData.dewpointF);
        break;
      }
    } else {
      if (currentData.tempC != null && currentData.dewpointC != null && currentData.humidity != null) {
        Weather.currentTemperature = Math.round(currentData.tempC);
        Weather.dewPoint = Math.round(currentData.dewpointC);
        break;
      }      
    }
  }
  if (i<obsLimit) {
    // Valid temperature data was obtained, populate additional related variables.
    Weather.humidity = Math.round(currentData.humidity);
    // Feels like temperature if available.
    if (temperatureUnit=='fahrenheit') {
      if (currentData.feelsLikeF != null) {
        Weather.feelsLike = Math.round(currentData.feelsLikeF);
      } else {
        Weather.feelsLike = Weather.currentTemperature;
      }
    } else {
      if (currentData.feelsLikeC != null) {
        Weather.feelsLike = Math.round(currentData.feelsLikeC);
      } else {
        Weather.feelsLike = Weather.currentTemperature;
      }
    }
  }

  // Gets the weather code object for the code provided by the weather or weatherPrimary.
  let currConditionObj;
  for (i=0; i<obsLimit; i++) {
    currentData=rootData.response[0].periods[i];
    currConditionObj = getNWSCodeFromDesc(currentData.weatherPrimary);
    if (currConditionObj.code != 'xxx') {break;}
  }

  // Determine whether to use the day or night text and icon codes based on the time of day.
  const localHour=getLocalHour(Weather.TimeZone);

  if (localHour>5 && localHour<18) {
    // Daytime Icons and Conditions
    Weather.currentCondition = currConditionObj.DayDesc;
    Weather.currentIcon = currConditionObj.DayIcon;
  } else {
    // Nighttime Icons and Conditions
    Weather.currentCondition = currConditionObj.NightDesc;
    Weather.currentIcon = currConditionObj.NightIcon;
  }

  // Winds
  Weather.windSpeed='n/a';
  Weather.gusts='n/a';
  for (i=0; i<obsLimit; i++) {
    currentData=rootData.response[0].periods[i];
    if (windSpeedUnit=='mph') {
      if (currentData.windSpeedMPH != null) {
        Weather.windSpeed = `${currentData.windDir} ${Math.round(currentData.windSpeedMPH)} ${windSpeedUnit}`;  
        Weather.gusts = Math.round(currentData.windGustMPH);
        break;
      } 
    } else {
      if (currentData.windSpeedKPH != null) {
        Weather.windSpeed = `${currentData.windDir} ${Math.round(currentData.windSpeedKPH)} ${windSpeedUnit}`;  
        Weather.gusts = Math.round(currentData.windGustKPH);
        break;
      } 
    }
  }

  // Visibility (comes in as meters)
  Weather.visibility='n/a';
  for (i=0; i<obsLimit; i++) {
    currentData=rootData.response[0].periods[i];
    if (windSpeedUnit=='mph') {
      if (currentData.visibilityMI != null) {
        Weather.visibility = Math.round(currentData.visibilityMI);
        break;
      } 
    } else {
      if (currentData.visibilityKM != null) {
        Weather.visibility = Math.round(currentData.visibilityKM);
        break;
      } 
    }
  }
  // Barometric pressure from current, trend from 3 hours prior to current.
  // For station observations, there may be sea level pressure or current elevation pressure.
  // Values are in Pascals. Convert to InHg if temperatureUnit=='fahrenheit', otherwise convert to hPa.
  Weather.pressure='n/a';
  Weather.pressureTrend='';

  let curBaroPressure=0;
  let histBaroPressure=0;
  for (i=0; i<obsLimit; i++) {
    currentData=rootData.response[0].periods[i];
    if (temperatureUnit=='fahrenheit') {
      if (currentData.spressureIN != null) {
        curBaroPressure=currentData.spressureIN;
        break;
      } else if (currentData.altimiterIN != null) {
        curBaroPressure=currentData.altimiterIN;
        break;
      }
    } else {
      if (currentData.spressureMB != null) {
        curBaroPressure=currentData.spressureMB;
        break;
      } else if (currentData.altimiterMB != null) {
        curBaroPressure=currentData.altimiterMB;
        break;
      }
    }
  }
  // If there is a valid current barometric pressure, try to find a corresponding value 
  // from an earlier period.
  if (curBaroPressure>0) {
    for (let j=obsLimit; j>i; j--) {
      // Look backwards from the earliest period back towards the current valid observation.
      currentData=rootData.response[0].periods[i];
      if (temperatureUnit=='fahrenheit') {
        if (currentData.spressureIN != null) {
          histBaroPressure=currentData.spressureIN;
          break;
        } else if (currentData.altimiterIN != null) {
          histBaroPressure=currentData.altimiterIN;
          break;
        }
      } else {
        if (currentData.spressureMB != null) {
          histBaroPressure=currentData.spressureMB;
          break;
        } else if (currentData.altimiterMB != null) {
          histBaroPressure=currentData.altimiterMB;
          break;
        }
      }
    }
  }
  if (curBaroPressure>0) {
    Weather.pressure = curBaroPressure;

    if (histBaroPressure>0) {
      const pressDelta = (curBaroPressure-histBaroPressure);
      if (pressDelta>1.5) {
        Weather.pressureTrend = ' ▲';
      } else if (pressDelta<-1.5) {
        Weather.pressureTrend = ' ▼';
      } else {
        Weather.pressureTrend = '';
      }
    }
  }
}

async function fetchWeatherForecast() {
  // XWeather forecast query for next 7.5 days in 12-hour steps. (Day/Night)
  // Extra 0.5 day is used because after 5pm the 1st period is the night period and the 7-day starts with the next day period.

  const queryParams = new URLSearchParams({
    filter: `daynight`,
    plimit: 15
  });

  const rootData = await fetchAPIData(`${urlBase}/forecasts/${latitude},${longitude}?${queryParams.toString()}`);

  // 7-Day Forecast 12-hour blocks 1st block may be today or tonight.
  // isDay(Boolean) indicates whether block 0 is day or night starting.
  const forecastData = rootData.response[0].periods;

  // There are 4 forecast periods:
  // current day, current night, tomorrow day, and tomorrow night.
  // XWeather returns a set of day/night forecast blocks 12-hours long.

  // Day night logic.
  // isDay is a variable used by the sequencer to decide which pages to display.
  // The Weather object indexes need to always reflect that index=0 is the day.
  // If it has passed, then it will not be shown in the sequence.

  // If day has already passed isDaytime will be false and the day forecast is not provided.
  let dayNightBias=1;
  isDay=false;
  if (forecastData[0].isDay) {
    dayNightBias=0;
    isDay=true;
  }

  for (let i = dayNightBias; i <= 3; i++) {
    
    // Gets the weather code object for the code provided by the nws icon or short description.
    const currConditionObj = getNWSCodeFromDesc(forecastData[i-dayNightBias].weatherPrimary);

    // Assign icon and temperature data based on the period.
    if (i==0 || i==2) {
      // Day Period
      Weather.forecastIcon[i] = currConditionObj.DayIcon;
      if (temperatureUnit=='fahrenheit') {
        Weather.forecastTemp[i] = Math.round(forecastData[i-dayNightBias].maxTempF);
      } else {
        Weather.forecastTemp[i] = Math.round(forecastData[i-dayNightBias].maxTempC);
      }
    } else {
      // Night Period
      Weather.forecastIcon[i] = currConditionObj.NightIcon;
      if (temperatureUnit=='fahrenheit') {
        Weather.forecastTemp[i] = Math.round(forecastData[i-dayNightBias].minTempF);
      } else {
        Weather.forecastTemp[i] = Math.round(forecastData[i-dayNightBias].minTempC);
      }
    }

    // forecastPrecip: PrecipType is derived from the weather_code if precipChance >40, otherwise default to 'precip'
    // also normalize probability values to multiples of 10%.
    const precipChance=Math.round(forecastData[i-dayNightBias].pop*.1)*10;
    let precipType='precip';
    if (precipChance>40) {
      // weather_code has a distinguishing precipitation type
      if (i==0 || i==2) {
        // Day Period
        precipType=currConditionObj.DayDesc;
      } else {
        // Night Period
        precipType=currConditionObj.NightDesc;
      }
    }
    Weather.forecastPrecip[i] = `${precipChance}% Chance<br/> of ${precipType}`;

    // forecastNarrative is handled by a separate function that builds the narration.
    if (i==0 || i==2) {
      // Day Period
      Weather.forecastNarrative[i] = buildNarrative(forecastData,(i-dayNightBias),"DAY");
    } else {
      // Night Period
      Weather.forecastNarrative[i] = buildNarrative(forecastData,(i-dayNightBias),"NIGHT");
    }
    // Format the narration with expanded terms for speech.
    Weather.forecastSpeech[i] = VFormat(Weather.forecastNarrative[i]);
  }

  // 7-day outlook logic. 1st day starts on the next day period.

  for (let i = 0; i < 7; i++) {
    // Min - Max temperature for the day. (i*2)+dayNightBias==day /max +1==night / min
    if (temperatureUnit=='fahrenheit') {
      Weather.outlookHigh[i]=Math.round(forecastData[(i*2)+dayNightBias].maxTempF);
      Weather.outlookLow[i]=Math.round(forecastData[(i*2)+dayNightBias+1].minTempF);
    } else {
      Weather.outlookHigh[i]=Math.round(forecastData[(i*2)+dayNightBias].maxTempC);
      Weather.outlookLow[i]=Math.round(forecastData[(i*2)+dayNightBias+1].minTempC);
    }

    // Condition and icon come from the day period.
    // Gets the weather code object for the code provided by the nws icon or short description.
    const currConditionObj = getNWSCodeFromDesc(forecastData[(i*2)+dayNightBias].weatherPrimary);
    const activePhrase = forecastData[(i*2)+dayNightBias].weatherPrimary;
    // Split phrases on 2 lines to fit inside the boxes.
    const formattedCondition = activePhrase.split(' ').join('<br/>');

    Weather.outlookCondition[i] = formattedCondition;
    Weather.outlookIcon[i] = currConditionObj.DayIcon;
  }

}

export async function getWeatherXWeather(p_lat,p_long){
  // Store the latitude & longitude in the module for other internal functions to use.
  latitude=p_lat;
  longitude=p_long;
  
  // Initialize the TWC endpoint.
  setXWeatherUrl();


  // Units configuration
  switch (CONFIG.units) {
    case 'e': {
      // US English / Imperial
      windSpeedUnit=`mph`;
      temperatureUnit=`fahrenheit`;
      precipitationUnit=`inch`;
      break;
    }
    case 'm': {
      // Metric km/h, Celsius, mm
      windSpeedUnit=`km/h`;
      temperatureUnit=`celsius`;
      precipitationUnit=`millimeter`;
      break;
    }
    case 'h': {
      // UK mph, Celsius, mm
      windSpeedUnit=`mph`;
      temperatureUnit=`celsius`;
      precipitationUnit=`millimeter`;
      break;
    }
  }

  await Promise.all([fetchWeatherCurrent(),fetchXWAlerts(),fetchWeatherForecast()]);

  return true;
}
