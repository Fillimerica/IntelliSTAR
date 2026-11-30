### TWC Local on the 8's IntelliSTAR Emulator

This is an website HTML/Javascript emulation of the Weather Channel's Local on the 8's IntelliSTAR system.

Original fork from: [GitHub - qconrad/intellistar-emulator: A web application that displays weather information in the same visual presentation as the cable headend unit Intellistar.](https://github.com/qconrad/intellistar-emulator)

#### Summary of Enhancements in this Fork:

+ Configurable weather forecast providers

  - XWeather (requires API key, free tier is adequate for private use) provides worldwide conditions, forecasts and alerts. API key requires registration but does not require payment. As of November 2026 the free tier allows approximately 5000 Local on the 8's runs per month.

  - US NWS (free USA locations only) no key required interface is now complete and is the default for US locations. Open-Meteo remains the default for non-US locations.

  - Open-Meteo free worldwide no key required interface is complete and is the default for non-US locations. Alerts are provided for US locations only.

  - The Weather Corporation default interface has been entirely re-written, now uses the more modern v3 API and no longer fetches Alerts from the US National Weather Service. 

  - Depreciated API key has been removed, replaced with a working key behind a proxy for demonstration purposes.

+ API Keys can be stored in a reverse proxy rather than in the source code.

+ Configurable radar providers
  
  - New leaflet-rainviewer based radar provider works much better on limited hardware such as streaming boxes.

+ Full Voice Narration Support using the PiperTTS Engine
- Full Weather Alert Support
  
  - including separate pages for each alert.

- URL Parameter Direct Start

- Settings Stored in Browser User Persistence

- Updated UI Dialog
  
  - including expanded control over many options

- Myriad of Bug Fixes

- Updates to Page Sequencing to Match Actual Local on the 8's

- Easy to Understand Deployment Instructions (I hope...)

This project was requested by my son Matthew, and is dedicated to him. May his love for all things weather and the Weather Channel never diminish.

#### Release Summary

Version 2.3.0 - Formal release of the XWeather weather provider interface. This provider requires an API key but offers a free tier that is large enough to suit most users' needs. With this release, nws is the default for US locations and xweather is the default for non-us locations. This is to provide some real-world testing of these providers on the github.io live demonstration deployment.

Version 2.2.1 - Enhanced looping to expose looping functionality in the UI and added loop=nnn to the url line as well. Looping can now be configured with a delay time in seconds between sucessive runs.

Version 2.2.0 - Formal release of the US NWS weather provider interface. The principal benefit of using the NWS interface over the Open-Meteo interface for US locations is that the NWS API uses real-time nearest station observation data for the current conditions. 
- Also major revisions to the mainscript scheduler and the UI elements to FINALLY implement proper looping.

Version 2.1.0 - Formal release of the open-meteo interface. Also includes numerous cosmetic and animation fixes discovered during interface construction. 
Changed narrative text to be more concise and is separate from the longer spoken narration text. A new narration engine has been created that takes raw
weather data and constructs the forecast summary from those elements which replicates what is available from the TWC provider. This engine can be used for
other interfaces as well.

Version 2.0.0 - New weather data model supports multiple providers. Depreciated API keys removed and replaced with an interface to a reverse proxy for secure access. Uses open-meteo for geocoding services, searches are no longer limited to just US zip codes and airport codes, locations can now be specified.
In the TWC provider, alerts now come directly from the v3 API and are no longer limited to only the USA.

Version 1.5.x - Sunset of BasicTTS public Piper server. Switched to pythonanywhere based server. Fixed PiperTTS client code
to handle generic Piper TTS server endpoints without explicit listing of URLs.

Version 1.4.x - Added master volume control in UI to control playback volume on a per device basis. Useful when normalizing playback volume with other sources on devices such as Smart TVs. Option is saved into the browser local storage and is persistent.

Version 1.3.x - Added new url options, added dual radar providers based on location.\
Version 1.2.x - Added configurable radar providers.\
Version 1.1.x - Major code refactoring to make deployment and distribution easier.\
Version 1.0.0 - Initial Push to Github.

#### Live Project Demo: [IntelliSTAR Emulator](https://fillimerica.github.io/IntelliSTAR/)

#### Deployment Options

1. Clone and host on your favorite webserver.

2. Clone and host locally self-hosted.
   
   Tested using Node.JS locally on Windows and Linux. I'm guessing that other web servers such as apache and IIS would also work, although I haven't tested those options.

#### Handling the real-time voice narration:

Real-time voice narration requires access to a PiperTTS web based voice server.

1. If deploying to a webserver, you should also host a PiperTTS instance on a different port.

2. If deploying the self-hosted option, an internal PiperTTS instance can be hosted on the same computer. There are instructions on how to do this further down in this document.

Note: There are a very few publicly accessible PiperTTS web servers and no guarantee that the sponsors will keep them active open and free. As of January 2026, I am aware of the following options:

1. pythonanywhere.com offers a limited free hosting account that is suitable for hosting a PiperTTS server with a limited number of voices. I will include a link to documentation and a youtube video for help using this option.

2. basictts.com provides a limited PiperTTS server with about eight US and UK voices. As of January 2026 it is operational and works without any additional conmfiguration.

As of January 2026 the project was internal and unversioned. Now that it is mostly complete will be updating the github repo and will be including a version on the main UI screen.

#### Deployment Instructions: [Local Deployment](./docs/Local_Deployment_Instructions.md)

#### General Usage Instructions: [Operation Instructions](./docs/IntelliSTAR_Operation.md)

---

#### Cloud Based PiperTTS Server Configuration using PythonAnywhere

A local PiperTTS server instance is the preferred configuration and is covered in the main Deployment Instructions. However, there may be situations where the desired web server host doesn't allow or support this option.

In this tutorial I explore using the commercial python hosting service pythonanywhere.com to host a PiperTTS voice server instance. 

DISCLAIMER: _I am not a sponsor, do not control nor influence the product availability or costs of this option, nor can I guarantee this will remain a viable option in the future._

#### Link to Tutorial Video: [PiperTTS Cloud Deployment](https://youtu.be/rpK0eaShpgE)

#### Configuring the IntelliSTAR Emulator to Use a PythonAnywhere Hosted PiperTTS Server

> [!IMPORTANT]
> You will need the complete web address (url) of the operational PiperTTS server prior to updating the IntelliSTAR emulator configuration. Please follow the instructions in the tutorial video above first.

#### Configure non-local PiperTTS voice server interface: [Instructions](./docs/IntelliSTAR_Configuration_Troubleshooting.md#configuring-the-intellistar-emulator-to-use-a-pythonanywhere-hosted-pipertts-server)
