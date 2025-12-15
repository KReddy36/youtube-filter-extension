document.getElementById("filterButton").addEventListener("click", async () => {
  let tab = await chrome.tabs.query({active:true});
  if (tab[0].url != null) {
    if (tab[0].url.slice(0,23)  == "https://www.youtube.com") { 

      await chrome.scripting.executeScript({
        func : activateFiltering,
        args : [document.getElementById("filterInput").value],
        target : { tabId: tab[0].id }
      });

      await chrome.scripting.insertCSS({
        files : ["changes.css"],
        target : { tabId: tab[0].id }
      });  
    }
  }
});

function activateFiltering(maxLength) {

  function filter() {
    const nonVideos = document.querySelectorAll("ytd-rich-section-renderer","ytd-shelf-renderer","ytd-search-pyv-renderer","grid-shelf-view-model");
    nonVideos.forEach(element => {
      element.remove();
    });

    const ads = document.querySelectorAll("ytd-ad-slot-renderer");
    ads.forEach(element => {
      if (url=="https://www.youtube.com/" && element.closest("ytd-rich-item-renderer") != null) {
        element.closest("ytd-rich-item-renderer").remove();
      }
      else if (url.slice(0,31)=="https://www.youtube.com/results") {
        element.remove();
      }
    });

    const lengths = document.querySelectorAll(".yt-badge-shape__text");
    lengths.forEach(element => {
      if (parseInt(element.innerHTML[0]) != NaN) {
        let videoLength = 0;
        if (element.innerHTML.length < 6) {          
          videoLength = element.innerHTML.slice(0,-3);
        }
        else {
          videoLength = parseInt(element.innerHTML.slice(0,-6)*60) + parseInt(element.innerHTML.slice(-5,-3));
        }
        if (videoLength > maxLength-1){
          if (url=="https://www.youtube.com/" && element.closest("ytd-rich-item-renderer") != null) {
            element.closest("ytd-rich-item-renderer").remove();
          }
          else if (url.slice(0,31)=="https://www.youtube.com/results") {
            if (element.closest("ytd-video-renderer") != null) {
              element.closest("ytd-video-renderer").remove();
            }
            else if (element.closest("ytd-grid-video-renderer") != null) {
              element.closest("ytd-grid-video-renderer").remove();
            }
          }
          else if (url.slice(0,29)=="https://www.youtube.com/watch") {
            if (element.closest("yt-lockup-view-model") != null) {
              element.closest("yt-lockup-view-model").remove();
            }
          }
        }
      }
    });
  }

  if (maxLength<=0) {
    maxLength = 1;
  }

  if (typeof url == null) {
    let url = window.location.href;
    const loadObserver = setInterval(() => {
      filter();
      if (url != window.location.href) {
          clearInterval(loadObserver);
      }
    }, 1000);
  }
  else {
    url = window.location.href;
    const loadObserver = setInterval(() => {
      filter();
      if (url != window.location.href) {
        clearInterval(loadObserver);
      }
    }, 1000);
  }
  filter();
}

document.getElementById("learnButton").addEventListener("click", async () => {
  let tab = await chrome.tabs.query({active:true});
  if (tab[0].url != null) {
    if (tab[0].url.slice(0,23)  == "https://www.youtube.com") { 

      await chrome.scripting.executeScript({
        func : activateLearning,
        target : { tabId: tab[0].id }
      });
    }
  }
});

function activateLearning() {
  
  function store(day,hours) {
      setTimeout(async () => {
        if (window.location.href.slice(0,29)=="https://www.youtube.com/watch") {
          let result = await chrome.storage.local.get(["inputs","lengths"])

          let input = [false,false,false,false,false,false,false];
          input[day] = true;
          input.push(hours);
          let ts_inputs = await chrome.storage.local.get(["inputs"]);
          if (Object.keys(ts_inputs).length === 0) {
            ts_inputs = {"inputs":[]};
          }
          ts_inputs["inputs"].push(input);

          let ts_lengths = await chrome.storage.local.get(["lengths"]);
          if (Object.keys(ts_lengths).length === 0) {
            ts_lengths = {"lengths":[]};
          }
          ts_lengths["lengths"].push(document.querySelector("video").duration);

          chrome.storage.local.set({"inputs":ts_inputs["inputs"],"lengths":ts_lengths["lengths"]})

          result = await chrome.storage.local.get(["inputs","lengths"])
          console.log(result);
        }
        activateLearning();
      },2000)
  }

  let time = new Date();
  if (typeof url == null) {
    let url = window.location.href;
    const loadObserver = setInterval(() => {
      if (url != window.location.href) {
        clearInterval(loadObserver);
        store(time.getDay(),time.getHours());
      }
    }, 1000);
    let flag = document.createElement("div");
    flag.innerText = loadObserver;
    flag.className = "yt_extension_learning_id";
    document.body.appendChild(flag)
    console.log(flag);
  }
  else {
    url = window.location.href;
    const loadObserver = setInterval(() => {
      if (url != window.location.href) {
        clearInterval(loadObserver);
        store(time.getDay(),time.getHours());
      }
    }, 1000);
    let flag = document.createElement("div");
    flag.innerText = loadObserver;
    flag.className = "yt_extension_learning_id";
    document.body.appendChild(flag)
    console.log(flag);
  }
}

document.getElementById("clearButton").addEventListener("click", async () => {
  let tab = await chrome.tabs.query({active:true});
  if (tab[0].url != null) {
    if (tab[0].url.slice(0,23)  == "https://www.youtube.com") { 
      chrome.storage.local.remove(["inputs","lengths"])
    }
  }
});

document.getElementById("modelButton").addEventListener("click", async () => {
  let tab = await chrome.tabs.query({active:true});
  if (tab[0].url != null) {
    if (tab[0].url.slice(0,23)  == "https://www.youtube.com") {

      let color = await chrome.action.getBadgeBackgroundColor({tabId : tab[0].id});
      color = color.toString();

      if (color != [255, 0, 0, 100]) {
        chrome.action.setBadgeBackgroundColor({color : [255, 0, 0, 100], tabId : tab[0].id});
        chrome.action.setBadgeText({text : ".", tabId : tab[0].id});

        await chrome.scripting.executeScript({
          files : ["tf-core.js","tf-converter.js","tf-backend-webgl.js","tf-layers.js"],
          target : { tabId: tab[0].id }
        });
      }

      await chrome.scripting.executeScript({
        func : createModel,
        target : { tabId: tab[0].id }
      },
      (injectionResults) => {
        document.getElementById("filterInput").value = injectionResults[0].result;
      }
      );

    }
  }
});

async function createModel(){

  let model = tf.sequential();
  model.add(tf.layers.dense({units: 32, activation:"elu", inputShape: [8]}));
  model.add(tf.layers.dense({units: 10, activation:"relu"}));
  model.add(tf.layers.dense({units: 1, activation:"elu"}));
  model.compile({loss: 'meanSquaredError', optimizer: 'adam'});

  let xdata = await chrome.storage.local.get(["inputs"]);
  let ydata = await chrome.storage.local.get(["lengths"]);
  xdata = xdata["inputs"]
  ydata = ydata["lengths"]

  xdata = tf.tensor2d(xdata,[xdata.length,8]);
  ydata = tf.tensor2d(ydata,[ydata.length,1]);

  let time = new Date();
  let day = time.getDay()
  let hours = time.getHours()

  let pdata = [false,false,false,false,false,false,false];
  pdata[day] = true;
  pdata.push(hours);
  pdata = tf.tensor2d(pdata,[1,8]);

  console.log(await model.fit(xdata, ydata, 
    {epochs:800,verbose:2,shuffle:true,batchSize:32,validationSplit:0.2}
  ));

  let length = model.predict(pdata).dataSync()
  length = parseInt(length[0].toString().slice(0,3));
  return(length);
}

document.getElementById("testButton").addEventListener("click", async () => {
  let tab = await chrome.tabs.query({active:true});
  if (tab[0].url != null) {
    if (tab[0].url.slice(0,23)  == "https://www.youtube.com") {
      await chrome.scripting.executeScript({
        func : fabricateData,
        target : { tabId: tab[0].id }
      });
    }
  }
});

function fabricateData() {
  const inputData = [
    [true, false, false, false, false, false, false, 3],
    [false, true, false, false, false, false, false, 5],
    [false, false, true, false, false, false, false, 7],
    [false, false, false, true, false, false, false, 12],
    [false, false, false, false, true, false, false, 18],
    [false, false, false, false, false, true, false, 21],
    [false, false, false, false, false, false, true, 2],
    [true, false, false, false, false, false, false, 6],
    [false, true, false, false, false, false, false, 9],
    [false, false, true, false, false, false, false, 14],

    [false, false, false, true, false, false, false, 16],
    [false, false, false, false, true, false, false, 20],
    [false, false, false, false, false, true, false, 22],
    [false, false, false, false, false, false, true, 1],
    [true, false, false, false, false, false, false, 4],
    [false, true, false, false, false, false, false, 10],
    [false, false, true, false, false, false, false, 13],
    [false, false, false, true, false, false, false, 15],
    [false, false, false, false, true, false, false, 19],
    [false, false, false, false, false, true, false, 23],

    [false, false, false, false, false, false, true, 0],
    [true, false, false, false, false, false, false, 8],
    [false, true, false, false, false, false, false, 11],
    [false, false, true, false, false, false, false, 17],
    [false, false, false, true, false, false, false, 13],
    [false, false, false, false, true, false, false, 6],
    [false, false, false, false, false, true, false, 7],
    [false, false, false, false, false, false, true, 5],
    [true, false, false, false, false, false, false, 12],
    [false, true, false, false, false, false, false, 14],

    [false, false, true, false, false, false, false, 9],
    [false, false, false, true, false, false, false, 18],
    [false, false, false, false, true, false, false, 22],
    [false, false, false, false, false, true, false, 3],
    [false, false, false, false, false, false, true, 4],
    [true, false, false, false, false, false, false, 15],
    [false, true, false, false, false, false, false, 16],
    [false, false, true, false, false, false, false, 20],
    [false, false, false, true, false, false, false, 11],
    [false, false, false, false, true, false, false, 8],
  ];

  const lengths = [
    12, 18, 33, 60, 92, 140, 8, 20, 27, 48,
    71, 110, 152, 5, 16, 30, 42, 58, 97, 165,
    3, 26, 39, 55, 62, 83, 120, 14, 44, 53,
    37, 75, 132, 11, 9, 68, 79, 118, 50, 29,
  ];

  chrome.storage.local.set({"inputs":inputData,"lengths":lengths})
}

document.getElementById("printButton").addEventListener("click", async () => {
  let tab = await chrome.tabs.query({active:true});
  if (tab[0].url != null) {
    if (tab[0].url.slice(0,23)  == "https://www.youtube.com") {
      await chrome.scripting.executeScript({
        func : logInfo,
        target : { tabId: tab[0].id }
      });
    }
  }
});

//also disables learning, add that to the learning button

async function logInfo() {
  console.log(await chrome.storage.local.get(["inputs","lengths"]));
  ids = document.getElementsByClassName("yt_extension_learning_id");
  console.log(ids[ids.length-1].innerText);
  clearInterval(ids[ids.length-1].innerText);
}

/*TEST DATA

  let pdata = [
    [true, false, false, false, false, false, false, 5],
    [false, true, false, false, false, false, false, 8],
    [false, false, true, false, false, false, false, 16],
    [false, false, false, true, false, false, false, 14],
    [false, false, false, false, true, false, false, 19],
    [false, false, false, false, false, true, false, 21],
    [false, false, false, false, false, false, true, 3],
    [true, false, false, false, false, false, false, 11],
    [false, true, false, false, false, false, false, 13],
    [false, false, true, false, false, false, false, 18]
  ];
  pdata = tf.tensor2d(pdata,[pdata.length,8]);

  let lengths = [19,28,70,61,102,145,12,46,52,77];

  lengths = tf.tensor2d(lengths,[lengths.length,1]);

*/