// Import the data to customize and insert them into page
const fetchData = () => {
  // ?name=X loads customize_data/X.json, else the public default
  const name = new URLSearchParams(location.search).get("name");
  fetch(`customize_data/${name || "customize"}.json`)
    .then(data => data.json())
    .then(data => {
      dataArr = Object.keys(data);
      dataArr.map(customData => {
        if (data[customData] !== "") {
          if (customData === "imagePath") {
            document
              .querySelector(`[data-node-name*="${customData}"]`)
              .setAttribute("src", data[customData]);
          } else {
            document.querySelector(`[data-node-name*="${customData}"]`).innerText = data[customData];
          }
        }

        // Check if the iteration is over
        // Run amimation if so
        if ( dataArr.length === dataArr.indexOf(customData) + 1 ) {
          animationTimeline();
        } 
      });
    });
};

// Animation Timeline
const animationTimeline = () => {
  // long wish texts: shrink the photo scene until photo + text fit the screen height
  const six = document.querySelector(".container div.six");
  const fit = window.innerHeight / six.scrollHeight;
  if (fit < 1) six.style.setProperty("--w", `calc(min(92vw, 76vh) * ${(fit * 0.95).toFixed(3)})`);
  // Spit chars that needs to be animated individually
  const textBoxChars = document.getElementsByClassName("hbd-chatbox")[0];
  const hbd = document.getElementsByClassName("wish-hbd")[0];

  // letters mark an emoji part with "/" (e.g. "Love you/❤️ !"); Array.from keeps emoji whole, so just drop it
  textBoxChars.innerHTML = `<span>${Array.from(textBoxChars.innerHTML.replace(/\s*\/\s*/, " "))
    .join("</span><span>")}</span`;

  hbd.innerHTML = `<span>${Array.from(hbd.innerHTML.replace(/\s*\/\s*/, " "))
    .join("</span><span>")}</span`;

  // Christmas trees as a forest: TREE_COUNT random trees released one at a time,
  // evenly every PERIOD / TREE_COUNT seconds, so no band of trees bunches up.
  // Column step 3 (coprime with COLS) puts each next tree far from the last one.
  // Depth: small trees sit behind, fainter and slower (parallax).
  const TREE_COUNT = 42;
  const COLS = 7;
  const PERIOD = 12; // every tree restarts on this beat when looping, so the spread stays even
  const baloons = document.querySelector(".baloons");
  for (let i = 0; i < TREE_COUNT; i++) {
    const img = document.createElement("img");
    const col = (i * 3) % COLS;
    const depth = 0.6 + Math.random() * 0.45; // 0.6 far .. 1.05 near
    img.src = `img/tree${Math.floor(Math.random() * 11) + 1}.svg`;
    img.alt = "";
    img.style.left = `${(col / (COLS - 1)) * 90 - 3 + (Math.random() * 10 - 5)}%`;
    img.style.width = `calc(clamp(90px, 14vw, 180px) * ${depth.toFixed(2)})`;
    img.style.opacity = (0.5 + (depth - 0.6) * 1.1).toFixed(2);
    img.style.zIndex = Math.round(depth * 100);
    img.dataset.dur = (6 + (1.05 - depth) * 10).toFixed(2); // near 6s, far 10.5s, always < PERIOD
    img.dataset.delay = ((i * PERIOD) / TREE_COUNT).toFixed(2);
    baloons.appendChild(img);
  }
  // park trees below the screen until floatTrees runs, else they show on the first scenes
  TweenMax.set(".baloons img", { y: window.innerHeight + 20 });
  const floatTrees = (repeat = 0) =>
    document.querySelectorAll(".baloons img").forEach(img =>
      TweenMax.fromTo(
        img,
        +img.dataset.dur,
        { y: window.innerHeight + 20 },
        {
          y: -400,
          ease: Linear.easeNone,
          repeat,
          repeatDelay: PERIOD - img.dataset.dur,
          delay: +img.dataset.delay
        }
      )
    );

  // Debug: open page with ?trees to show only the tree scene, looping
  if (new URLSearchParams(location.search).has("trees")) {
    document.querySelectorAll(".container > div:not(.seven)").forEach(el => (el.style.display = "none"));
    document.querySelector(".container").style.visibility = "visible";
    floatTrees(-1);
    return;
  }

  const ideaTextTrans = {
    opacity: 0,
    y: -20,
    rotationX: 5,
    skewX: "15deg"
  };

  const ideaTextTransLeave = {
    opacity: 0,
    y: 20,
    rotationY: 5,
    skewX: "-15deg"
  };

  const tl = new TimelineMax();

  tl
    .to(".container", 0.1, {
      visibility: "visible"
    })
    .from(".one", 0.7, {
      opacity: 0,
      y: 10
    })
    .from(".two", 0.4, {
      opacity: 0,
      y: 10
    })
    .to(
      ".one",
      0.7,
      {
        opacity: 0,
        y: 10
      },
      "+=2.5"
    )
    .to(
      ".two",
      0.7,
      {
        opacity: 0,
        y: 10
      },
      "-=1"
    )
    .from(".three", 0.7, {
      opacity: 0,
      y: 10
      // scale: 0.7
    })
    .to(
      ".three",
      0.7,
      {
        opacity: 0,
        y: 10
      },
      "+=2"
    )
    .from(".four", 0.7, {
      scale: 0.2,
      opacity: 0
    })
    .from(".fake-btn", 0.3, {
      scale: 0.2,
      opacity: 0
    })
    .staggerTo(
      ".hbd-chatbox span",
      0.5,
      {
        visibility: "visible"
      },
      0.05
    )
    .to(".fake-btn", 0.1, {
      backgroundColor: "rgb(127, 206, 248)"
    })
    .to(
      ".four",
      0.5,
      {
        scale: 0.2,
        opacity: 0,
        y: -150
      },
      "+=0.7"
    )
    .from(".idea-1", 0.7, ideaTextTrans)
    .to(".idea-1", 0.7, ideaTextTransLeave, "+=1.5")
    .from(".idea-2", 0.7, ideaTextTrans)
    .to(".idea-2", 0.7, ideaTextTransLeave, "+=1.5")
    .from(".idea-3", 0.7, ideaTextTrans)
    .to(".idea-3 strong", 0.5, {
      scale: 1.2,
      x: 10,
      backgroundColor: "rgb(21, 161, 237)",
      color: "#fff"
    })
    .to(".idea-3", 0.7, ideaTextTransLeave, "+=1.5")
    .from(".idea-4", 0.7, ideaTextTrans)
    .to(".idea-4", 0.7, ideaTextTransLeave, "+=1.5")
    .from(
      ".idea-5",
      0.7,
      {
        rotationX: 15,
        rotationZ: -10,
        skewY: "-5deg",
        y: 50,
        z: 10,
        opacity: 0
      },
      "+=0.5"
    )
    .to(
      ".idea-5 .smiley",
      0.7,
      {
        rotation: 90,
        x: 8
      },
      "+=0.4"
    )
    .to(
      ".idea-5",
      0.7,
      {
        scale: 0.2,
        opacity: 0
      },
      "+=2"
    )
    .staggerFrom(
      ".idea-6 span",
      0.8,
      {
        scale: 3,
        opacity: 0,
        rotation: 15,
        ease: Expo.easeOut
      },
      0.2
    )
    .staggerTo(
      ".idea-6 span",
      0.8,
      {
        scale: 3,
        opacity: 0,
        rotation: -15,
        ease: Expo.easeOut
      },
      0.2,
      "+=1"
    )
    // trees run outside tl so their long slow float doesn't delay the photo scene
    .call(floatTrees)
    .from(
      ".adam-dp",
      0.5,
      {
        scale: 3.5,
        opacity: 0,
        x: 25,
        y: -25,
        rotationZ: -45
      },
      "+=5"
    )
    .fromTo(
      ".hat",
      0.9,
      // shuriken throw: starts below the screen bottom, spins 6 turns flying straight up, sticks on the head
      { x: 0, y: window.innerHeight, rotation: -2180, scaleX: -1, opacity: 1 },
      { x: 0, y: 0, rotation: -20, scaleX: -1, opacity: 1, ease: Power2.easeOut }
    )
    .staggerFrom(
      ".wish-hbd span",
      0.7,
      {
        opacity: 0,
        y: -50,
        // scale: 0.3,
        rotation: 150,
        skewX: "30deg",
        ease: Elastic.easeOut.config(1, 0.5)
      },
      0.1
    )
    .staggerFromTo(
      ".wish-hbd span",
      0.7,
      {
        scale: 1.4,
        rotationY: 150
      },
      {
        scale: 1,
        rotationY: 0,
        color: "#c0392b",
        ease: Expo.easeOut
      },
      0.1,
      "party"
    )
    .from(
      ".wish h5",
      0.5,
      {
        opacity: 0,
        y: 10,
        skewX: "-15deg"
      },
      "party"
    )
    .staggerTo(
      ".eight svg",
      1.5,
      {
        visibility: "visible",
        opacity: 0,
        scale: 80,
        repeat: 3,
        repeatDelay: 1.4
      },
      0.3
    )
    .to(".six", 0.5, {
      opacity: 0,
      y: 30,
      zIndex: "-1"
    })
    .staggerFrom(".nine p", 1, ideaTextTrans, 1.2)
    .to(
      ".last-smile",
      0.5,
      {
        rotation: 90
      },
      "+=1"
    );

  // Debug: open page with ?end to jump to the final photo scene and pause
  if (new URLSearchParams(location.search).has("end")) tl.seek("party+=1.5").pause();
  // tl.seek("currentStep");
  // tl.timeScale(2);

  // Restart Animation on click
  const replyBtn = document.getElementById("replay");
  replyBtn.addEventListener("click", () => {
    tl.restart();
  });
};

// Falling snow behind every scene, for the whole show
const snow = document.createElement("div");
snow.className = "snow";
snow.setAttribute("aria-hidden", "true");
for (let i = 0; i < 30; i++) {
  const flake = document.createElement("span");
  flake.textContent = "❄";
  flake.style.left = `${Math.random() * 100}%`;
  flake.style.fontSize = `${0.8 + Math.random() * 1}rem`;
  flake.style.opacity = (0.5 + Math.random() * 0.5).toFixed(2);
  flake.style.animationDuration = `${8 + Math.random() * 8}s`;
  flake.style.animationDelay = `${-Math.random() * 16}s`; // already mid-fall on load
  flake.style.setProperty("--drift", `${Math.random() * 120 - 60}px`);
  snow.appendChild(flake);
}
document.body.appendChild(snow);

// script/sound.js starts the show: the play button click runs fetchData() with the music