// The current scene controls which view is drawn and which inputs are accepted.
const SCENE = {
  GRASS_GARDEN: 0,
  SHOP: 1,
  WATER_GARDEN: 2,
  WINDOW_ROOM: 3,
  MANHOLE: 4,
  DISPENSER: 5,
  SWAMP: 6,
  BLOCKED_ENTRY: 7,
  NOT_FOUND: 8,
  WINDOW_STUDY: 9
};
let activeSceneNumber = SCENE.GRASS_GARDEN;
// The same overlay handles both black and white scene fades.
let isWhiteFlashTransitioning = false;
let whiteFlashOpacity = 0;
let whiteFlashDirection = 1;
let sceneToShowAfterFlash = null;
let whiteFlashOverlay;
// Shop, cutscene, and retry state.
let shopPageElement;
let purchasedShopProduct;
let shopVisits = 0;
let shopErrorDialog;
let shopKeyButton;
let manholeScene;
let dispensingScene;
let fadeToWater = false;
let sceneFadeColor = "#fff";
let windowBlackoutUntil = null;
let archiveTitleAnimation;
let gardenNavigationHint;
let archiveEntries = 0;
let swampRetryButton;
let swampRetryTimer;
let swimHeight = 0;
let swimVelocity = 0;
let swimThrust = 0;
let wasSwimKeyDown = false;
let swampSignLabel;
// Distances along the route from the vending machine to the swamp sign.
const SWAMP_TURN_RADIUS = 150;
const SWAMP_TURN_LENGTH = Math.PI * SWAMP_TURN_RADIUS / 2;
const SWAMP_WALK_LENGTH = 370;
const SWAMP_SIGN_X = 923;
const SWAMP_SIGN_Z = -340;
let shopProductGrid;
let shopProductDetails;
let shopLoadingDialog;
let shopSuccessDialog;
let windowStudyElement;
let windowStudyWindow;
let windowRoomElement;
let frenchWindowElement;
let windowRoomRestartButton;
let windowRoomRestartTimer = null;
let archiveTitlePage;
let archiveBeginButton;
let imageSequenceOverlay; // Stores the black HTML layer used to cover the sketch during the opening
let currentImageCard;
let introImagesReady;
let introImages = [];
let isImageSequencePlaying = true; // Keeps camera and click controls disabled until all seven slides finish

//[const] stands for constant, and it does what [let] does, but the value is unchangable.
const FIRST_IMAGE_DURATION = 3000; // 3 seconds
const LAST_IMAGE_DURATION = 700; // 0.7 seconds
const IMAGE_FADE_DURATION = 500; // 0.5 seconds
const GARDEN_REVEAL_DURATION = 500; // 2D to 3D
const WINDOW_ROOM_RESTART_BUTTON_DELAY = 10000;
// Edit the three item names, images, or descriptions here.
const SHOP_PRODUCTS = [
  { id: "key", name: "Key", image: "images/item2.jpg", description: "The Advanced Door Key is a universal access device engineered to overcome architectural resistance. Equipped with dual adaptive pincers and a rotational torque amplifier, it employs proprietary Lock Compatibility Technology (LCT) to negotiate with uncooperative locking mechanisms. Its central helical actuator converts manual rotation into calibrated unlocking force, eliminating the need for conventional keys. The device operates entirely on human-generated kinetic energy, ensuring uninterrupted functionality during power outages and Wi-Fi failures. Minor side effects include excessive confidence when approaching unfamiliar doors. Interestingly, its sophisticated pincer architecture has also demonstrated exceptional compatibility with beverage bottle caps, an application initially dismissed by its developers." },
  { name: "Artificial Breather", image: "images/item1.jpg", description: "The Artificial Breather is a compact respiratory device designed to supplement conventional human breathing in environments where atmospheric conditions are unstable or incompatible with normal respiratory functions. Developed as an alternative to bulky respiratory equipment, the device integrates air filtration, oxygen regulation, and respiratory assistance into a lightweight, portable structure. Its cylindrical body contains a miniature atmospheric processing system that selectively extracts and regulates breathable gases from the surrounding environment. An internal membrane separates unwanted particles and gaseous compounds, while an adaptive pressure regulation mechanism responds to the user's natural breathing rhythm. Rather than requiring manual operation, the device automatically adjusts its output according to changes in respiratory demand and environmental conditions. The external structure is manufactured from a lightweight, biocompatible polymer, with a standardized mouthpiece designed to accommodate different users. Its minimal appearance reflects an emphasis on functionality, portability, and ease of maintenance. The absence of visible electronic components is attributed to the integration of sensors and processing mechanisms within the interior walls of the device. Originally conceived for applications in extreme environments, the Artificial Breather was subsequently adapted for everyday use in densely populated urban areas experiencing deteriorating atmospheric conditions. Potential applications include underground exploration, industrial operations, emergency evacuation, and habitation in artificially controlled environments." },
  { name: "Hypnotizer", image: "images/item3.jpg", description: "The Hypnotizer is a portable cognitive manipulation device. When rotated, its stainless-steel coils generate a gravitational field specifically targeting human thoughts. Through a process known as Cerebral Centrifugation, rational thoughts are displaced toward the outer coils, leaving the brain conveniently receptive to external instructions. The device requires no batteries, operating instead on intellectual energy extracted from its subject. Government Safety Notice: Under the Cognitive Autonomy Protection Act, unauthorized hypnotization is strictly prohibited. Users must obtain consent prior to activation, not during or after. Use during elections, examinations, marriage proposals, and salary negotiations constitutes a criminal offence. The manufacturer accepts no responsibility for involuntary personality adjustments.", soldOut: true },
];
// The archive slideshow plays these images in order.
const INTRO_IMAGE_PATHS = [
  "images/1.jpg",
  "images/2.jpg",
  "images/3.png?v=accb2407",
  "images/4.png",
  "images/5.jpg?v=cbc5ba6b",
  "images/6.jpg",
  "images/7.jpg",
];
// A slide without an image uses its color placeholder.
const PLACEHOLDER_IMAGE_COLORS = [
  "#823823", // Placeholders for now                                 DRAW!
  "#86744b",
  "#225727",
  "#20577f",
  "#9376ae",
  "#522838",
  "#d9c588",
];

let clickDetectionCanvas; // Offscreen 3D canvas used to detect mouse clicks on 3D shapes
const CAMERA_EYE_HEIGHT = -50; // default eye level height of camera
let cameraHorizontalPosition = 0;
let cameraVerticalPosition = CAMERA_EYE_HEIGHT;
let cameraDepthPosition;
let cameraHorizontalAngle = 0; // Current left/right head-turning angle of camera (in radians)
let cameraVerticalAngle = 0; // Current up/down head-tilting angle of camera
let cameraRouteDistance = 0; // Tracks how far along the path the camera has walked
let cameraRouteStartDepth;
let hasCameraRouteStarted = false;
let cameraRouteArrivalTime = null; // Records the exact timestamp (in ms)
let gardenRevealPauseStartTime = null;
let selectedCameraRoute = "vending"; //to the vending machine!

// [null] means there isn’t a value here yet. It’s different from 0 or false: those are actual values.
// For example, cameraRouteArrivalTime starts as null because the camera hasn’t reached the route’s end.
// Once it arrives, the code stores the arrival time.

const START_ROUTE_CURVE_POINTS = [
  { x: 240, z: 40 }, // Starts before the corridor
  { x: 200, z: 40 },
  { x: 150, z: 40 },
  { x: 110, z: 40 } // Walks straight toward the quarter-circle
];
const GARDEN_TURN_RADIUS = 100;
const GARDEN_TURN_CONTROL_DISTANCE = GARDEN_TURN_RADIUS * 0.55228475;
const GARDEN_TURN_CURVE_POINTS = [
  { x: 110, z: 40 },
  { x: 110 - GARDEN_TURN_CONTROL_DISTANCE, z: 40 },
  { x: 10, z: -60 + GARDEN_TURN_CONTROL_DISTANCE },
  { x: 10, z: -60 } // Completes a smooth quarter-circle just beyond the wall end
];
const VENDING_TURN_RADIUS = 130;
const VENDING_TURN_CONTROL_DISTANCE = VENDING_TURN_RADIUS * 0.55228475;
const VENDING_TURN_CURVE_POINTS = [
  { x: 10, z: -60 },
  { x: 10, z: -60 - VENDING_TURN_CONTROL_DISTANCE },
  { x: 140 - VENDING_TURN_CONTROL_DISTANCE, z: -190 },
  { x: 140, z: -190 } // Completes a quarter-circle facing the vending machine
];
const VENDING_APPROACH_CURVE_POINTS = [
  { x: 140, z: -190 },
  { x: 170, z: -190 },
  { x: 200, z: -190 },
  { x: 230, z: -190 } // Continues straight toward the vending machine
];

// Manhole alternative
const GARDEN_WALK_CURVE_POINTS = [
  { x: 0, z: 0 },
  { x: 0, z: -300 }, //moves forward
  { x: -120, z: -680 }, // curve to the left
  { x: -120, z: -830 }
];
const MANHOLE_TURN_CURVE_POINTS = [
  { x: -120, z: -830 },
  { x: -120, z: -1000 }, // Past the corner
  { x: -290, z: -1000 }, // Around the corner
  { x: -290, z: -900 } // Facing manhole
];
const ROOM_B_MANHOLE_TURN_CURVE_POINTS = [
  { x: -290, z: -900 },
  { x: -290, z: -1000 },
  { x: -120, z: -1000 },
  { x: -120, z: -830 }
];
const MANHOLE_COVER_X = -290;
const MANHOLE_COVER_DEPTH = -810;
const ROOM_B_DOOR = { x: -15, z: -145, width: 88, height: 224, depth: 10 };
const ROOM_B_DOOR_ANGLE = Math.PI;
const ROOM_B_DOOR_STOP_DISTANCE = 145; // About five paces in garden units.
const ROOM_B_TO_DOOR_CURVE = [
  { x: -120, z: -830 },
  { x: -120, z: -590 },
  { x: ROOM_B_DOOR.x, z: ROOM_B_DOOR.z - 300 },
  { x: ROOM_B_DOOR.x, z: ROOM_B_DOOR.z - ROOM_B_DOOR_STOP_DISTANCE }
];

//calculations for the curves
const CURVE_SAMPLE_COUNT = 400; // Number of steps used to measure the curve for constant walking speed
const START_ROUTE_DISTANCE_TABLE = createCurveDistanceLookupTable(START_ROUTE_CURVE_POINTS); // Precalculates distances along the entry curve
const GARDEN_TURN_DISTANCE_TABLE = createCurveDistanceLookupTable(GARDEN_TURN_CURVE_POINTS); // Measures the quarter-circle around the wall
const GARDEN_WALK_DISTANCE_TABLE = createCurveDistanceLookupTable(GARDEN_WALK_CURVE_POINTS);
const MANHOLE_TURN_DISTANCE_TABLE = createCurveDistanceLookupTable(MANHOLE_TURN_CURVE_POINTS);
const VENDING_TURN_DISTANCE_TABLE = createCurveDistanceLookupTable(VENDING_TURN_CURVE_POINTS);
const VENDING_APPROACH_DISTANCE_TABLE = createCurveDistanceLookupTable(VENDING_APPROACH_CURVE_POINTS);
const ROOM_B_MANHOLE_TURN_DISTANCE_TABLE = createCurveDistanceLookupTable(ROOM_B_MANHOLE_TURN_CURVE_POINTS);
const ROOM_B_TO_DOOR_DISTANCE_TABLE = createCurveDistanceLookupTable(ROOM_B_TO_DOOR_CURVE);
const START_ROUTE_FIRST_LENGTH = START_ROUTE_DISTANCE_TABLE[START_ROUTE_DISTANCE_TABLE.length - 1].distance;
const GARDEN_TURN_LENGTH = GARDEN_TURN_DISTANCE_TABLE[GARDEN_TURN_DISTANCE_TABLE.length - 1].distance;
const START_ROUTE_LENGTH = START_ROUTE_FIRST_LENGTH + GARDEN_TURN_LENGTH; // Stops after the quarter-circle at the wall end
const SLOWDOWN_START_DISTANCE = 60; // Starts slowing down during the final 60 units of the starting curve
const MINIMUM_WALKING_SPEED_FACTOR = 0.25; // Keeps a slow crawl until the camera reaches the reveal pause
const GARDEN_REVEAL_PAUSE_DURATION = 3000; // Holds at the garden reveal for three seconds before walking resumes
const GARDEN_WALK_LENGTH = GARDEN_WALK_DISTANCE_TABLE[GARDEN_WALK_DISTANCE_TABLE.length - 1].distance; // Total pixel length of curve 1
const MANHOLE_TURN_LENGTH = MANHOLE_TURN_DISTANCE_TABLE[MANHOLE_TURN_DISTANCE_TABLE.length - 1].distance; // Total pixel length of curve 2
const MANHOLE_ROUTE_LENGTH = GARDEN_WALK_LENGTH + MANHOLE_TURN_LENGTH; // Progress value where the original manhole route ends
const VENDING_TURN_LENGTH = VENDING_TURN_DISTANCE_TABLE[VENDING_TURN_DISTANCE_TABLE.length - 1].distance;
const VENDING_APPROACH_LENGTH = VENDING_APPROACH_DISTANCE_TABLE[VENDING_APPROACH_DISTANCE_TABLE.length - 1].distance;
const VENDING_ROUTE_LENGTH = START_ROUTE_LENGTH + VENDING_TURN_LENGTH + VENDING_APPROACH_LENGTH;
const ROOM_B_MANHOLE_TURN_LENGTH = ROOM_B_MANHOLE_TURN_DISTANCE_TABLE[ROOM_B_MANHOLE_TURN_DISTANCE_TABLE.length - 1].distance;
const ROOM_B_TO_DOOR_LENGTH = ROOM_B_TO_DOOR_DISTANCE_TABLE[ROOM_B_TO_DOOR_DISTANCE_TABLE.length - 1].distance;
const ROOM_B_ROUTE_LENGTH = ROOM_B_MANHOLE_TURN_LENGTH + ROOM_B_TO_DOOR_LENGTH;
const SIDE_WALL_X = -200;
const FRONT_WALL_DEPTH = -720;
const FRONT_WALL_WIDTH = 180;
const FRONT_WALL_CENTER_X = SIDE_WALL_X - FRONT_WALL_WIDTH / 2; // Calculates center X of the front wall so its edge meets the right wall
const SIDE_WALL_END_DEPTH = -900; // Far Z coordinate where the right grey wall ends
const SIDE_WALL_LENGTH = FRONT_WALL_DEPTH - SIDE_WALL_END_DEPTH; // Calculates the total length of the right grey wall
const SIDE_WALL_CENTER_DEPTH = (FRONT_WALL_DEPTH + SIDE_WALL_END_DEPTH) / 2; // Calculates the center depth of the right grey wall
const GARDEN_WALL_HEIGHT = 200; // Vertical height of both grey walls
const GARDEN_WALL_THICKNESS = 10; // Thickness of both grey walls
const STARTING_WALL_X = 120; // Centers the new wall alongside the initial leftward walk
const STARTING_WALL_DEPTH = -38.5; // Sets one side of the opening corridor 78.5 units from its center
const STARTING_OPPOSITE_WALL_DEPTH = 2 * START_ROUTE_CURVE_POINTS[0].z - STARTING_WALL_DEPTH; // Mirrors the wall across the opening path
const STARTING_WALL_LENGTH = 180; // Ends the wall just before the new path joins the original route
const STARTING_OPPOSITE_WALL_EXTENSION = 600; // Adds another 300 units to the existing extension
const STARTING_OPPOSITE_WALL_LENGTH = STARTING_WALL_LENGTH + STARTING_OPPOSITE_WALL_EXTENSION;
const STARTING_OPPOSITE_WALL_X = STARTING_WALL_X - STARTING_OPPOSITE_WALL_EXTENSION / 2; // Aligns the camera-entry end with the right wall
const VENDING_MACHINE_X = 380; // Places the vending machine to the garden's right when facing the manhole wall
const VENDING_MACHINE_Z = -190; // Moves the machine 100 units farther into the garden
const VENDING_MACHINE_WIDTH = 70; // Sets the vending machine's width
const VENDING_MACHINE_HEIGHT = 150; // Sets the vending machine's height
const VENDING_MACHINE_DEPTH = 60; // Sets the vending machine's depth
const GARDEN_TREE_RING_CENTER_X = (STARTING_OPPOSITE_WALL_X - STARTING_OPPOSITE_WALL_LENGTH / 2 + VENDING_MACHINE_X) / 2;
const GARDEN_TREE_RING_CENTER_DEPTH = (STARTING_OPPOSITE_WALL_DEPTH + FRONT_WALL_DEPTH + MANHOLE_COVER_DEPTH + VENDING_MACHINE_Z) / 4;
const GARDEN_TREE_RING_RADII = [1000, 1065, 1130, 1195, 1260, 1325, 1390, 1455];
const GARDEN_TREE_COUNT_PER_ROW = 28;
const GARDEN_TREE_HEIGHT_SCALE = 2.5;
const GARDEN_SHRUB_RING_RADII = [900, 960];
const GARDEN_SHRUB_COUNT_PER_ROW = 58;
const GARDEN_FOLIAGE_PALETTE = [
  [23, 65, 28],
  [34, 88, 34],
  [47, 112, 41],
  [63, 131, 54],
  [38, 88, 62],
  [83, 118, 45]
];
const VENDING_BUTTON_FLASH_DURATION = 2700; // Matches the start button's 2.7-second flash cycle
const VENDING_BUTTON_FLASH_KEYFRAMES = [
  { percent: 0, brightness: 1 },
  { percent: 12, brightness: 1 },
  { percent: 13, brightness: 0.42 },
  { percent: 17, brightness: 0.42 },
  { percent: 18, brightness: 1 },
  { percent: 30, brightness: 1 },
  { percent: 31, brightness: 0.5 },
  { percent: 36, brightness: 0.5 },
  { percent: 37, brightness: 1 },
  { percent: 64, brightness: 1 },
  { percent: 65, brightness: 0.38 },
  { percent: 69, brightness: 0.38 },
  { percent: 70, brightness: 1 },
  { percent: 100, brightness: 1 }
]; // Repeats the start button's uneven flash pattern on the vending machine
const CAMERA_LOOK_AT_DELAY = 777; // Milliseconds to wait after arriving before tilting the camera down to the manhole

function getSelectedCameraRouteLength() { // Returns the endpoint for the currently selected route
  if (selectedCameraRoute === "manhole") return MANHOLE_ROUTE_LENGTH;
  if (selectedCameraRoute === "roomB") return ROOM_B_ROUTE_LENGTH;
  if (selectedCameraRoute === "swamp") return SWAMP_TURN_LENGTH + SWAMP_WALK_LENGTH;
  return VENDING_ROUTE_LENGTH;
}

let manholeCoverPhoto; // Stores the loaded manhole cover image
let circularManholeTexture; // Stores a circular crop of the manhole cover photo
let concreteWallTexture; // Stores the loaded concrete wall image
let grassTexture; // Stores the loaded grass image
let duskSkyTexture; // Stores the loaded dusk sky image
let otherDawnSkyTexture;
let waterTexture;
let gardenDoorTexture;

// Load the photographs and textures before p5 draws the first frame.
function preload() {
  manholeCoverPhoto = loadImage("images/manhole.jpg"); // Loads the manhole cover photo
  concreteWallTexture = loadImage("images/greyWall.jpg"); // Loads the concrete wall texture
  grassTexture = loadImage("images/grass.jpg"); // Loads the grass texture
  duskSkyTexture = loadImage("images/dusk2.png"); // Loads the dusk sky image
  otherDawnSkyTexture = loadImage("images/otherdawn.jpg");
}

// Draw the water garden's repeating teal surface texture.
function createWaterTexture() {
  let textureGraphics = createGraphics(256, 256);
  textureGraphics.background(35, 111, 129);
  textureGraphics.noFill();

  for (let rowIndex = 0; rowIndex < 64; rowIndex++) {
    let blueShift = (Math.sin(rowIndex * 1.7) + 1) * 12;
    textureGraphics.stroke(70 + blueShift, 156 + blueShift, 173 + blueShift, 130);
    textureGraphics.strokeWeight(rowIndex % 5 === 0 ? 2 : 1);
    textureGraphics.beginShape();
    for (let x = 0; x <= 256; x += 8) {
      let waveY = rowIndex * 4 + Math.sin((x / 256) * TWO_PI * 3 + rowIndex * 0.6) * 1.5;
      textureGraphics.vertex(x, waveY);
    }
    textureGraphics.endShape();
  }

  return textureGraphics;
}

// Connect the title button to the slideshow and dim the title before it opens.
function bindArchiveStart() {
  if (archiveBeginButton) return;
  const startButton = document.getElementById("start-button");
  if (!startButton) return;
  archiveBeginButton = startButton;
  archiveTitlePage = document.getElementById("start-overlay");
  imageSequenceOverlay = document.getElementById("intro-overlay");
  currentImageCard = document.getElementById("intro-card");

  // Load and decode the slides while the title is visible.
  introImagesReady = currentImageCard ? Promise.all(INTRO_IMAGE_PATHS.map(loadIntroImage)) : Promise.resolve([]);

  startButton.addEventListener("click", async function (event) {
    event.preventDefault();
    if (startButton.disabled) return;
    startButton.disabled = true;
    introImages = await introImagesReady;
    if (archiveTitlePage?.animate) {
      archiveTitleAnimation = archiveTitlePage.animate(
        [{ filter: "brightness(1)" }, { filter: "brightness(0)" }],
        { duration: 240, fill: "forwards" }
      );
      setTimeout(beginArchiveSequence, 240);
    } else {
      beginArchiveSequence();
    }
  });
}

// Keep the decoded element so swapping it in never waits on an image request.
async function loadIntroImage(path) {
  if (!path) return null;
  const image = document.createElement("img");
  image.alt = "";
  image.src = path;
  try {
    await image.decode();
    return image;
  } catch {
    return null; // Use the slide's color if the image fails to load.
  }
}

// Wire the title screen as soon as the HTML is ready, independently of p5.
if (typeof document !== "undefined" && document.getElementById) {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindArchiveStart, { once: true });
  } else {
    bindArchiveStart();
  }
}

// Create the canvases, prepare the scene assets, and connect the HTML controls.
function setup() {
  bindArchiveStart();
  createCanvas(windowWidth, windowHeight, WEBGL).parent("canvas-container"); // Places the 3D canvas behind the independent HTML overlays
  clickDetectionCanvas = createGraphics(width, height, WEBGL); // matching invisible 3D buffer for click detection
  waterTexture = createWaterTexture();
  // Try the supported file extensions for the door texture.
  const doorPaths = ["images/door.png", "images/door.jpg", "images/door.jpeg", "images/door.webp"];
  function loadDoor(index) {
    if (index >= doorPaths.length) return;
    loadImage(doorPaths[index], image => { gardenDoorTexture = image; }, () => loadDoor(index + 1));
  }
  loadDoor(0);

  circularManholeTexture = createGraphics(256, 256); // Creates a 2D canvas to crop the manhole image into a circle
  circularManholeTexture.drawingContext.save(); // Saves the default canvas clipping state
  circularManholeTexture.drawingContext.beginPath(); // Starts a new drawing path for the circular mask
  circularManholeTexture.drawingContext.arc(128, 128, 128, 0, TWO_PI); // Defines a full circle centered at (128, 128) with a 128-pixel radius
  circularManholeTexture.drawingContext.clip(); // Clips all following drawings to the circular boundary
  circularManholeTexture.image(manholeCoverPhoto, 0, 0, 256, 256); // Draws the manhole photo inside the circular clip
  circularManholeTexture.drawingContext.restore(); // Restores the canvas state for future drawings

  cameraDepthPosition = (height / 2) / tan(PI / 6); // default p5.js camera Z distance
  cameraRouteStartDepth = cameraDepthPosition; // Anchors the route start to the camera's initial Z position
  let cameraStartingPosition = getCameraRoutePosition(0); // Finds the starting point to the right of the original route
  cameraHorizontalPosition = cameraStartingPosition.x; // Places the camera at the route's starting X position
  cameraDepthPosition = cameraStartingPosition.z; // Aligns the camera with the route's starting Z position
  cameraHorizontalAngle = getCameraRouteAngle(0); // Faces left along the new approach curve
  whiteFlashOverlay = document.getElementById("flash-overlay"); // Connects to the HTML div that handles the white flash
  whiteFlashOverlay.style.pointerEvents = "none";
  whiteFlashOverlay.style.zIndex = "1000";
  shopPageElement = document.getElementById("shop-overlay"); // Connects to the 2D shop page
  document.getElementById("shop-return")?.remove();
  shopProductGrid = document.getElementById("shop-products");
  shopProductDetails = document.getElementById("shop-product-details");
  shopLoadingDialog = document.getElementById("shop-loading");
  shopSuccessDialog = document.getElementById("shop-success");
  renderShopProducts();
  manholeScene = createManholeScene();
  dispensingScene = createDispensingScene();
  // Both successful purchases play the dispenser scene when confirmed.
  shopSuccessDialog.addEventListener("click", function (event) {
    const button = event.target.closest("button");
    if (!button || button.textContent.trim().toUpperCase() !== "OK") return;
    event.preventDefault();
    shopSuccessDialog.close();
    if (purchasedShopProduct) startDispensingFromShop();
  });
  // The window across the study opens the existing close-up.
  windowStudyElement = document.getElementById("window-study-overlay");
  windowStudyWindow = document.getElementById("window-study-window");
  windowStudyWindow.addEventListener("click", function () {
    if (activeSceneNumber === SCENE.WINDOW_STUDY && !isWhiteFlashTransitioning) {
      fadeToScene("windowRoom", "#000");
    }
  });

  // Reuse the close-up's sea, casements, and curtains in the distant window.
  windowRoomElement = document.getElementById("window-room-overlay");
  const farWindow = windowStudyWindow.parentElement;
  for (const part of windowRoomElement.querySelectorAll(".window-view, .window-curtain")) {
    const copy = part.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    farWindow.prepend(copy);
  }
  drawWindowStudy(document.getElementById("window-study-canvas"), farWindow,
    windowRoomElement.querySelector(".french-window"));

  // Attach the existing close-up controls.
  if (windowRoomElement) windowRoomElement.style.backgroundColor = "#152b52";
  frenchWindowElement = document.querySelector(".french-window");
  windowRoomRestartButton = document.getElementById("window-room-restart");
  frenchWindowElement?.addEventListener("click", toggleFrenchWindow);
  frenchWindowElement?.addEventListener("keydown", function (event) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      toggleFrenchWindow();
    }
  });
  windowRoomRestartButton?.addEventListener("click", restartArchive);
  swampRetryButton = document.getElementById("swamp-retry");
  swampRetryButton?.addEventListener("click", restartArchive);
}

// Build the product cards, description popups, and purchase buttons.
function renderShopProducts() {
  const detailTitle = document.getElementById("shop-product-title");
  const detailText = shopProductDetails.querySelector(".shop-description");
  shopErrorDialog = document.createElement("dialog");
  shopErrorDialog.setAttribute("aria-label", "Purchase error");
  shopErrorDialog.style.cssText = 'padding:24px;text-align:center;font:1rem "Times New Roman",serif';
  shopErrorDialog.innerHTML = '<p>ERROR</p><form method="dialog"><button autofocus>OK</button></form>';
  document.body.appendChild(shopErrorDialog);

  shopLoadingDialog.addEventListener("cancel", function (event) {
    event.preventDefault();
  });

  for (const product of SHOP_PRODUCTS) {
    const card = document.createElement("article");
    card.className = "shop-product";

    const title = document.createElement("h2");
    title.textContent = product.name;
    card.appendChild(title);

    const picture = document.createElement("button");
    picture.className = "shop-picture";
    picture.type = "button";
    picture.setAttribute("aria-haspopup", "dialog");
    picture.setAttribute("aria-label", `View description for ${product.name}`);

    if (product.image) {
      const image = document.createElement("img");
      image.src = product.image;
      image.alt = "";
      picture.appendChild(image);
    } else {
      const placeholder = document.createElement("span");
      placeholder.className = "shop-product-image";
      placeholder.setAttribute("aria-hidden", "true");
      placeholder.textContent = "Image placeholder";
      picture.appendChild(placeholder);
    }

    picture.addEventListener("click", function () {
      detailTitle.textContent = product.name;
      detailText.textContent = product.description;
      shopProductDetails.showModal();
    });
    card.appendChild(picture);

    const purchaseButton = document.createElement("button");
    purchaseButton.className = "shop-buy";
    purchaseButton.type = "button";
    if (product.soldOut) {
      purchaseButton.textContent = "Out of Stock";
      purchaseButton.disabled = true;
    } else {
      purchaseButton.textContent = "Purchase";
      purchaseButton.setAttribute("aria-label", `Purchase ${product.name}`);
      purchaseButton.addEventListener("click", function () {
        purchaseShopProduct(product);
      });
    }
    if (product.id === "key") shopKeyButton = purchaseButton;
    card.appendChild(purchaseButton);
    shopProductGrid.appendChild(card);
  }
}

// Show a loading delay, then display success or an error based on this visit's inventory.
function purchaseShopProduct(product) {
  const canPurchase = (product.id === "key") === (shopVisits === 1);
  shopLoadingDialog.showModal();
  const delay = 700 + Math.floor(Math.random() * 2401);
  setTimeout(function () {
    shopLoadingDialog.close();
    if (canPurchase) {
      purchasedShopProduct = product;
      shopSuccessDialog.showModal();
    } else {
      shopErrorDialog.showModal();
    }
  }, delay);
}

// Open or close the French window and update its accessible label.
function toggleFrenchWindow() {
  const isOpen = frenchWindowElement.classList.toggle("is-open");
  windowRoomElement.querySelector(".window-room").classList.toggle("window-open", isOpen);
  frenchWindowElement.setAttribute("aria-pressed", String(isOpen));
  frenchWindowElement.setAttribute("aria-label", `${isOpen ? "Close" : "Open"} the French window`);
  frenchWindowElement.title = `${isOpen ? "Close" : "Open"} the French window`;
}

// Resize both canvases and preserve the camera's place along the current path.
function windowResized() {
  resizeCanvas(windowWidth, windowHeight); // Resizes the main 3D canvas to match the new window size
  clickDetectionCanvas.resizeCanvas(width, height); // Resizes the hidden click-detection buffer to match
  cameraDepthPosition = (height / 2) / tan(PI / 6); // Recalculates the default Z distance for the new window height
  cameraRouteStartDepth = cameraDepthPosition - getCameraRouteOffset(cameraRouteDistance).z; // Adjusts cameraRouteStartDepth so the camera stays at its current spot on the path
  let cameraRoutePosition = getCameraRoutePosition(cameraRouteDistance); // Recalculates the camera's route position after resizing
  cameraHorizontalPosition = cameraRoutePosition.x; // Keeps the camera's X position aligned with the route
  cameraDepthPosition = cameraRoutePosition.z; // Keeps the camera's Z position aligned with the route
}

// Start the opening slideshow with the first image.
function startOpeningImageSequence() { // Displays the opening pictures before enabling the scene controls
  showPlaceholderImage(0); // Begins with the first color in the placeholder list
}

// Count this archive visit and show the opening slideshow.
function beginArchiveSequence() { // Replaces the landing page with the opening picture sequence
  archiveEntries++;
  if (archiveTitlePage) archiveTitlePage.hidden = true;
  if (!imageSequenceOverlay || !currentImageCard) {
    if (imageSequenceOverlay) imageSequenceOverlay.hidden = true;
    finishArchiveReveal();
    return;
  }
  imageSequenceOverlay.classList.remove("revealing"); // Resets the final reveal state before showing the slides
  imageSequenceOverlay.hidden = false; // Reveals the black background behind the picture placeholders
  startOpeningImageSequence(); // Begins the seven-picture introduction
}

// Enable the garden controls, or reveal the blocked passage on the third visit.
function finishArchiveReveal() {
  isImageSequencePlaying = false;
  if (archiveEntries < 3) {
    if (activeSceneNumber === SCENE.GRASS_GARDEN) showGardenNavigationHint();
    return;
  }
  activeSceneNumber = SCENE.BLOCKED_ENTRY;
  if (!swampRetryButton) return;
  swampRetryButton.hidden = true;
  swampRetryButton.setAttribute("aria-label", "Retry");
  setTimeout(function () {
    if (activeSceneNumber === SCENE.BLOCKED_ENTRY) swampRetryButton.hidden = false;
  }, 7000);
}

// Show the movement control until the visitor starts walking.
function showGardenNavigationHint() {
  if (typeof document === "undefined" || !document.body) return;
  if (!gardenNavigationHint) {
    gardenNavigationHint = document.createElement("p");
    gardenNavigationHint.textContent = "press the up arrow to navigate";
    gardenNavigationHint.style.cssText =
      'position:fixed;left:50%;bottom:clamp(22px,7vh,76px);transform:translateX(-50%);' +
      'width:max-content;max-width:90vw;margin:0;z-index:100;pointer-events:none;' +
      'color:white;text-align:center;font:clamp(13px,1.45vw,20px)/1.4 Georgia,serif;' +
      'letter-spacing:0.075em;text-shadow:0 1px 5px #000,0 0 10px #000';
    document.body.appendChild(gardenNavigationHint);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gardenNavigationHint.animate([
        {opacity:1, offset:0}, {opacity:0.67, offset:0.19}, {opacity:1, offset:0.32},
        {opacity:0.82, offset:0.58}, {opacity:0.95, offset:0.76}, {opacity:1, offset:1}
      ], {duration:2400, iterations:Infinity});
    }
  }
  gardenNavigationHint.hidden = false;
}

// Paint one black frame before swapping to the next slide.
function paintIntroBlackout() {
  return new Promise(resolve => {
    requestAnimationFrame(() => requestAnimationFrame(resolve));
  });
}

// Keep the current image in place until its fade to black has finished.
async function showPlaceholderImage(imageIndex) {
  await paintIntroBlackout();
  if (imageIndex >= INTRO_IMAGE_PATHS.length) {
    if (archiveEntries >= 3) activeSceneNumber = SCENE.BLOCKED_ENTRY; // Checks whether every placeholder has completed its cycle
    imageSequenceOverlay.style.setProperty("--intro-reveal-duration", `${GARDEN_REVEAL_DURATION}ms`); // Sets the garden reveal fade duration
    imageSequenceOverlay.classList.add("revealing"); // Fades the black overlay away to uncover the 3D scene gradually
    setTimeout(function () { // Waits until the garden has been fully revealed
      imageSequenceOverlay.hidden = true; // Removes the completed intro overlay
      imageSequenceOverlay.classList.remove("revealing"); // Resets the overlay for a future use
      finishArchiveReveal();
    }, GARDEN_REVEAL_DURATION); // Matches the wait to the overlay's CSS transition
    return; // Stops because there are no more slides
  }

  const imageSequenceProgress = imageIndex / (INTRO_IMAGE_PATHS.length - 1); // Measures this image's position in the sequence
  const imageDisplayDuration = FIRST_IMAGE_DURATION +
    (LAST_IMAGE_DURATION - FIRST_IMAGE_DURATION) * imageSequenceProgress; // Shortens each slide evenly from 3s to 0.7s
  const viewportPercent = 70 + 30 * imageSequenceProgress;
  const firstImageRatio = 1726 / 1198;
  const imageCardWidth = `min(${viewportPercent}vw, ${viewportPercent * firstImageRatio}dvh)`;
  const imageCardHeight = `min(${viewportPercent / firstImageRatio}vw, ${viewportPercent}dvh)`;
  const imageFadeDuration = Math.min(IMAGE_FADE_DURATION, imageDisplayDuration / 3); // Keeps fades visible without overwhelming shorter slides
  currentImageCard.style.width = imageCardWidth;
  currentImageCard.style.height = imageCardHeight;
  const image = introImages[imageIndex];
  currentImageCard.style.backgroundColor = image ? "transparent" : PLACEHOLDER_IMAGE_COLORS[imageIndex];
  currentImageCard.replaceChildren(...(image ? [image] : []));

  const fade = imageFadeDuration / imageDisplayDuration;
  const animation = currentImageCard.animate([
    { opacity: 0, offset: 0 },
    { opacity: 1, offset: fade },
    { opacity: 1, offset: 1 - fade },
    { opacity: 0, offset: 1 }
  ], imageDisplayDuration);

  await animation.finished;
  showPlaceholderImage(imageIndex + 1);
}

// Update the active scene and draw it once per frame.
function draw() {
  updateCameraFromKeyboard(); // Updates the camera position and angles from keyboard input or route movement
  if (activeSceneNumber === SCENE.GRASS_GARDEN && selectedCameraRoute === "manhole" &&
      cameraRouteArrivalTime !== null && millis() - cameraRouteArrivalTime >= 1250 &&
      !isWhiteFlashTransitioning) {
    // The close-up opens once the walk ends and the camera has started looking down.
    fadeToScene("manholeScene", "#000");
  }
  updateWhiteFlashTransition();
  if (activeSceneNumber === SCENE.SWAMP) updateSwampCamera();
  else updateCameraView();

  if (activeSceneNumber === SCENE.GRASS_GARDEN) {
    drawGardenScene(false);
    if (sceneToShowAfterFlash === "shop") {
      dispensingScene.capture(document.querySelector("#canvas-container canvas"));
    }
  } else if (activeSceneNumber === SCENE.WATER_GARDEN) {
    drawGardenScene(true);
  } else if (activeSceneNumber === SCENE.SWAMP) {
    drawSwamp();
  } else if (activeSceneNumber === SCENE.BLOCKED_ENTRY) {
    drawBlockedEntry();
  } else {
    background(0);
  }

  updateWhiteFlashOverlay(); // Updates the opacity of the white flash
}

// Move along the current garden path while the Up Arrow is held.
function updateCameraFromKeyboard() {
  if (isImageSequencePlaying) return;
  if (activeSceneNumber !== SCENE.GRASS_GARDEN && activeSceneNumber !== SCENE.WATER_GARDEN) return;

  if (keyIsDown(UP_ARROW)) {
    if (gardenNavigationHint) gardenNavigationHint.hidden = true;
    hasCameraRouteStarted = true;
    const atVendingRoute = selectedCameraRoute === "vending";
    const openingTurn = selectedCameraRoute === "roomB" && cameraRouteDistance < ROOM_B_MANHOLE_TURN_LENGTH;
    const previousDistance = cameraRouteDistance;
    const now = millis();
    const routeLength = getSelectedCameraRouteLength();
    let step = (openingTurn ? 0.032 : 0.06) * deltaTime;

    // Slow down before the first garden reveal and pause at that point.
    const distanceToReveal = START_ROUTE_LENGTH - previousDistance;
    if (atVendingRoute && distanceToReveal > 0 && distanceToReveal < SLOWDOWN_START_DISTANCE) {
      const fraction = distanceToReveal / SLOWDOWN_START_DISTANCE;
      step *= MINIMUM_WALKING_SPEED_FACTOR + (1 - MINIMUM_WALKING_SPEED_FACTOR) * fraction;
    }
    const waiting = atVendingRoute && gardenRevealPauseStartTime !== null &&
      now - gardenRevealPauseStartTime < GARDEN_REVEAL_PAUSE_DURATION;
    if (!waiting) {
      cameraRouteDistance = min(previousDistance + step, routeLength);
      if (atVendingRoute && gardenRevealPauseStartTime === null &&
          previousDistance < START_ROUTE_LENGTH && cameraRouteDistance >= START_ROUTE_LENGTH) {
        cameraRouteDistance = START_ROUTE_LENGTH;
        gardenRevealPauseStartTime = now;
      }
    }

    // Move the camera to the new point and record when the walk ends.
    const position = getCameraRoutePosition(cameraRouteDistance);
    cameraHorizontalPosition = position.x;
    cameraDepthPosition = position.z;
    if (previousDistance < routeLength && cameraRouteDistance >= routeLength && cameraRouteArrivalTime === null) {
      cameraRouteArrivalTime = now;
    }
  }

  if (hasCameraRouteStarted) updateGardenCameraAim();
}

// Ease the camera toward the route direction or its destination.
function updateGardenCameraAim() {
  let targetHorizontalAngle = getCameraRouteAngle(cameraRouteDistance); // Starts by aiming straight down the route
  let targetVerticalAngle = 0; // Starts by looking level at the horizon

  if (selectedCameraRoute !== "roomB" && selectedCameraRoute !== "swamp" && cameraRouteArrivalTime !== null &&
      millis() - cameraRouteArrivalTime >= CAMERA_LOOK_AT_DELAY) { // Checks if 777ms have passed since arriving
    let targetObjectPosition = selectedCameraRoute === "manhole" ? getManholeCoverWorldPosition() : getVendingMachineWorldPosition();
    let targetObjectHeight = selectedCameraRoute === "manhole" ? 77.5 : 80 - VENDING_MACHINE_HEIGHT / 2;
    let horizontalDistanceToTarget = targetObjectPosition.x - cameraHorizontalPosition; // Horizontal X distance from camera to the selected object
    let depthDistanceToTarget = targetObjectPosition.z - cameraDepthPosition; // Horizontal Z distance from camera to the selected object
    targetHorizontalAngle = atan2(horizontalDistanceToTarget, -depthDistanceToTarget); // Calculates the left/right angle pointing at the selected object
    targetVerticalAngle = -atan2(targetObjectHeight - cameraVerticalPosition, sqrt(horizontalDistanceToTarget * horizontalDistanceToTarget + depthDistanceToTarget * depthDistanceToTarget)); // Calculates the vertical tilt angle toward the selected object
  }

  const turningTime = selectedCameraRoute === "roomB" && cameraRouteDistance < ROOM_B_MANHOLE_TURN_LENGTH ? 1600 : 900;
  let cameraAdjustmentAmount = 1 - Math.exp(-deltaTime / turningTime); // Calculates a smooth frame-rate-independent interpolation factor: interpolation” means gradually calculating intermediate values between two positions or angles. It makes camera movement smooth rather than instantaneous.

  // This amount controls how much the camera turns toward its target on each frame.

  let horizontalAngleDifference = atan2( // Finds the shortest turn from the current angle to the target angle
    sin(targetHorizontalAngle - cameraHorizontalAngle), // Sine of the angle difference
    cos(targetHorizontalAngle - cameraHorizontalAngle) // Cosine of the angle difference
  );

  cameraHorizontalAngle += horizontalAngleDifference * cameraAdjustmentAmount; // Smoothly turns the camera horizontally toward the target
  cameraVerticalAngle = lerp(cameraVerticalAngle, targetVerticalAngle, cameraAdjustmentAmount); // Smoothly tilts vertical camera angle toward targetVerticalAngle
}

// Find the position along the selected route in garden coordinates.
function getCameraRouteOffset(distanceAlongRoute) {
  if (selectedCameraRoute === "swamp") {
    if (distanceAlongRoute <= SWAMP_TURN_LENGTH) {
      const angle = Math.PI + distanceAlongRoute / SWAMP_TURN_RADIUS;
      return {
        x: VENDING_MACHINE_X + Math.cos(angle) * SWAMP_TURN_RADIUS,
        z: VENDING_MACHINE_Z + Math.sin(angle) * SWAMP_TURN_RADIUS
      };
    }
    return { x: VENDING_MACHINE_X + distanceAlongRoute - SWAMP_TURN_LENGTH, z: SWAMP_SIGN_Z };
  }
 // Finds the camera's position along the selected route
  if (selectedCameraRoute === "vending" && distanceAlongRoute <= START_ROUTE_LENGTH) { // Uses the starting approach on the vending route
    if (distanceAlongRoute <= START_ROUTE_FIRST_LENGTH) {
      return getBezierCurvePointAtDistance(
        START_ROUTE_CURVE_POINTS,
        START_ROUTE_DISTANCE_TABLE,
        distanceAlongRoute
      );
    }

    return getBezierCurvePointAtDistance(
      GARDEN_TURN_CURVE_POINTS,
      GARDEN_TURN_DISTANCE_TABLE,
      distanceAlongRoute - START_ROUTE_FIRST_LENGTH
    );
  }

  if (selectedCameraRoute === "vending") { // Follows the right turn from the garden reveal to the vending machine
    let distanceAfterReveal = distanceAlongRoute - START_ROUTE_LENGTH;
    if (distanceAfterReveal <= VENDING_TURN_LENGTH) {
      return getBezierCurvePointAtDistance(
        VENDING_TURN_CURVE_POINTS,
        VENDING_TURN_DISTANCE_TABLE,
        distanceAfterReveal
      );
    }

    if (distanceAlongRoute >= VENDING_ROUTE_LENGTH) return VENDING_APPROACH_CURVE_POINTS[3];
    return getBezierCurvePointAtDistance(
      VENDING_APPROACH_CURVE_POINTS,
      VENDING_APPROACH_DISTANCE_TABLE,
      distanceAfterReveal - VENDING_TURN_LENGTH
    );
  }

  if (selectedCameraRoute === "roomB") {
    let remainingRouteDistance = distanceAlongRoute;
    if (remainingRouteDistance <= ROOM_B_MANHOLE_TURN_LENGTH) {
      return getBezierCurvePointAtDistance(
        ROOM_B_MANHOLE_TURN_CURVE_POINTS,
        ROOM_B_MANHOLE_TURN_DISTANCE_TABLE,
        remainingRouteDistance
      );
    }
    remainingRouteDistance -= ROOM_B_MANHOLE_TURN_LENGTH;

    return getBezierCurvePointAtDistance(ROOM_B_TO_DOOR_CURVE, ROOM_B_TO_DOOR_DISTANCE_TABLE, remainingRouteDistance);
  }

  if (distanceAlongRoute <= GARDEN_WALK_LENGTH) { // If the camera is on the first manhole-route curve
    return getBezierCurvePointAtDistance( // Finds the camera's point on the original garden route
      GARDEN_WALK_CURVE_POINTS, // Uses the garden walk's four control points
      GARDEN_WALK_DISTANCE_TABLE, // Uses the garden route's distance table
      distanceAlongRoute // Passes current distance along the original route
    );
  }

  if (distanceAlongRoute <= MANHOLE_ROUTE_LENGTH) { // If the camera is on the second, corner-turning curve
    return getBezierCurvePointAtDistance( // Finds the camera's point on the manhole turn
      MANHOLE_TURN_CURVE_POINTS, // Uses the manhole turn's four control points
      MANHOLE_TURN_DISTANCE_TABLE, // Uses the manhole turn's distance table
      distanceAlongRoute - GARDEN_WALK_LENGTH // Subtracts the first curve's length
    );
  }

  return MANHOLE_TURN_CURVE_POINTS[3]; // If at or past the end, returns the manhole route's endpoint
}

function getBezierCurvePoint(curveControlPoints, curveFraction) { // Calculates a point on a cubic Bézier curve
  let remainingCurveFraction = 1 - curveFraction; // Calculates how much of the curve remains
  let curveStartPoint = curveControlPoints[0]; // Starting anchor point
  let firstCurveControlPoint = curveControlPoints[1]; // First control handle
  let secondCurveControlPoint = curveControlPoints[2]; // Second control handle
  let curveEndPoint = curveControlPoints[3]; // Ending anchor point

  return { // Returns the blended 2D coordinate object
    x: remainingCurveFraction * remainingCurveFraction * remainingCurveFraction * curveStartPoint.x + // Cubic Bézier X blending formula term 1
      3 * remainingCurveFraction * remainingCurveFraction * curveFraction * firstCurveControlPoint.x + // Cubic Bézier X blending formula term 2
      3 * remainingCurveFraction * curveFraction * curveFraction * secondCurveControlPoint.x + // Cubic Bézier X blending formula term 3
      curveFraction * curveFraction * curveFraction * curveEndPoint.x, // Cubic Bézier X blending formula term 4
    z: remainingCurveFraction * remainingCurveFraction * remainingCurveFraction * curveStartPoint.z + // Cubic Bézier Z blending formula term 1
      3 * remainingCurveFraction * remainingCurveFraction * curveFraction * firstCurveControlPoint.z + // Cubic Bézier Z blending formula term 2
      3 * remainingCurveFraction * curveFraction * curveFraction * secondCurveControlPoint.z + // Cubic Bézier Z blending formula term 3
      curveFraction * curveFraction * curveFraction * curveEndPoint.z // Cubic Bézier Z blending formula term 4
  };

//curveFraction shows how far along the curve the point is, from 0 (start) to 1 (end).
//remainingCurveFraction is 1 minus curveFraction.

}

function createCurveDistanceLookupTable(curveControlPoints) { // Samples a Bézier curve to map curve fractions to distances
  let curveDistanceLookupTable = [{ curveFraction: 0, distance: 0 }]; // Starts the lookup table at the beginning of the curve
  let previousCurvePoint = getBezierCurvePoint(curveControlPoints, 0); // Stores the starting coordinate for distance measurement
  let totalCurveDistance = 0; // Running total of distance along the curve

  for (let sampleIndex = 1; sampleIndex <= CURVE_SAMPLE_COUNT; sampleIndex++) { // Samples the full curve at even intervals
    let curveFraction = sampleIndex / CURVE_SAMPLE_COUNT; // Calculates this sample's fraction along the curve
    let curvePoint = getBezierCurvePoint(curveControlPoints, curveFraction); // Finds the point at this fraction
    totalCurveDistance += Math.hypot(curvePoint.x - previousCurvePoint.x, curvePoint.z - previousCurvePoint.z); // Adds the distance from the previous sample
    curveDistanceLookupTable.push({ curveFraction, distance: totalCurveDistance }); // Saves this fraction and its distance
    previousCurvePoint = curvePoint; // Saves this point for measuring the next segment
  }

  return curveDistanceLookupTable;
}

function getBezierCurvePointAtDistance(curveControlPoints, curveDistanceLookupTable, requestedCurveDistance) { // Finds the point at a requested distance along the curve

  // Binary search narrows the sorted distance table to the two samples around the requested distance.

  let lowerTableIndex = 0; // First possible sample index
  let upperTableIndex = curveDistanceLookupTable.length - 1; // Last possible sample index
  while (lowerTableIndex + 1 < upperTableIndex) { // Keeps narrowing the search to the two nearest samples
    let middleTableIndex = Math.floor((lowerTableIndex + upperTableIndex) / 2); // Checks the sample halfway between the current bounds
    if (curveDistanceLookupTable[middleTableIndex].distance < requestedCurveDistance) { // Compares the midpoint distance with the requested distance
      lowerTableIndex = middleTableIndex; // Moves the lower bound forward
    } else {
      upperTableIndex = middleTableIndex; // Moves the upper bound backward
    }
  }

  let lowerTableEntry = curveDistanceLookupTable[lowerTableIndex]; // Sample just before the requested distance
  let upperTableEntry = curveDistanceLookupTable[upperTableIndex]; // Sample just after the requested distance
  let interpolationFraction = (requestedCurveDistance - lowerTableEntry.distance) / (upperTableEntry.distance - lowerTableEntry.distance); // Finds how far between the two samples the point lies
  let curveFraction = lowerTableEntry.curveFraction +
    (upperTableEntry.curveFraction - lowerTableEntry.curveFraction) * interpolationFraction; // Interpolates the fraction along the curve
  return getBezierCurvePoint(curveControlPoints, curveFraction); // Returns the point at that fraction

}

function getCameraRoutePosition(distanceAlongRoute) { // Converts route distance into world-space X and Z coordinates
  let cameraRouteOffset = getCameraRouteOffset(distanceAlongRoute); // Gets the curve offset at this distance
  return { // Returns world coordinates
    x: cameraRouteOffset.x, // World X position
    z: cameraRouteStartDepth + cameraRouteOffset.z // World Z position
  };
}

function getCameraRouteAngle(distanceAlongRoute) { // Finds the direction the camera faces along the route
  if (
    selectedCameraRoute === "vending" &&
    distanceAlongRoute === START_ROUTE_LENGTH &&
    gardenRevealPauseStartTime !== null
  ) {
    return 0; // Turns 90 degrees toward the garden while the camera stays at the wall end
  }

  let positionBeforeCamera = getCameraRoutePosition(max(0, distanceAlongRoute - 1)); // Samples just behind the current position
  let positionAfterCamera = getCameraRoutePosition(min(getSelectedCameraRouteLength(), distanceAlongRoute + 1)); // Samples just ahead, stopping at the route end
  return atan2(positionAfterCamera.x - positionBeforeCamera.x, positionBeforeCamera.z - positionAfterCamera.z); // Calculates the route's direction
}

function getManholeCoverWorldPosition() { // Returns the manhole cover's world X and Z coordinates
  return { // Returns coordinate object
    x: MANHOLE_COVER_X, // Manhole X coordinate
    z: cameraRouteStartDepth + MANHOLE_COVER_DEPTH // Manhole Z coordinate relative to cameraRouteStartDepth
  };
}

function getVendingMachineWorldPosition() { // Returns the vending machine's world coordinates
  return { // Returns the vending machine's coordinates
    x: VENDING_MACHINE_X, // Uses the machine's fixed horizontal position
    z: cameraRouteStartDepth + VENDING_MACHINE_Z // Aligns machine depth with the route's world-space origin
  };
}

function getPointCameraFaces() { // Calculates a point one unit in front of the camera
  let horizontalViewScale = cos(cameraVerticalAngle); // Reduces horizontal view distance when looking up or down
  return { // Returns the 3D point one unit in front of the camera
    x: cameraHorizontalPosition + sin(cameraHorizontalAngle) * horizontalViewScale, // Target X coordinate
    y: cameraVerticalPosition - sin(cameraVerticalAngle), // Target Y coordinate
    z: cameraDepthPosition - cos(cameraHorizontalAngle) * horizontalViewScale // Target Z coordinate
  };
}

// Point the p5 camera using the current position and viewing angles.
function updateCameraView() {
  let cameraFacingPoint = getPointCameraFaces(); // Gets the point the camera should face
  camera(cameraHorizontalPosition, cameraVerticalPosition, cameraDepthPosition, cameraFacingPoint.x, cameraFacingPoint.y, cameraFacingPoint.z, 0, 1, 0); // Positions and orients the camera
}

// Keep the arrow keys from scrolling the page while controlling the sketch.
function keyPressed() {
  if ([LEFT_ARROW, RIGHT_ARROW, UP_ARROW, DOWN_ARROW].includes(keyCode)) {
    return false; // Prevents default browser scrolling when using arrow keys
  }
}

// --- ROOM SCENES ---

// Draw the selected garden with its lighting, plants, and interactive objects.
function drawGardenScene(isRoomB) {
  if (isRoomB) {
    background(255, 238, 181);
    drawGardenSky(true);
    ambientLight(190, 171, 125);
    directionalLight(255, 229, 149, -0.5, 1, -0.35);
    directionalLight(76, 91, 103, 0.65, 0.5, 0.4);
  } else {
    background(74, 47, 54);
    drawGardenSky(false);
    ambientLight(75, 48, 55);
    directionalLight(150, 93, 76, -0.5, 1, -0.35);
  }
  if (isRoomB) {
    drawWaterFloor();
  } else {
    drawGrassFloor();
  }

  drawGardenWalls(isRoomB);
  drawGardenShrubLine();
  drawGardenTreeLine();
  if (!isRoomB) {
    drawTreesBehindVendingMachine();
    if (selectedCameraRoute === "swamp") {
      const bushX = VENDING_MACHINE_X + SWAMP_WALK_LENGTH + 50;
      drawGardenShrub(bushX, cameraRouteStartDepth + SWAMP_SIGN_Z - 112, 701);
      drawGardenShrub(bushX + 8, cameraRouteStartDepth + SWAMP_SIGN_Z + 112, 702);
      drawSwampSign();
    }
  }
  if (isRoomB) {
    drawGardenDoor();
    drawWaterGardenMachine();
  } else {
    drawVendingMachineBox();
  }

  let manholeCoverWorldPosition = getManholeCoverWorldPosition(); // Gets the world coordinates of the manhole
  push();
  translate(manholeCoverWorldPosition.x, 77.5, manholeCoverWorldPosition.z); // Places the manhole just above the floor
  noStroke(); // Disables outlines on the manhole cylinder
  fill(90, 90, 90); // Sets a dark metallic grey color for the manhole rim
  cylinder(45, 5); // Draws the 3D cylindrical body of the manhole (manholeCoverRadius 45, height 5)
  pop(); // Restores the transformation matrix
  drawManholeCoverSurface(manholeCoverWorldPosition.x, 74.8, manholeCoverWorldPosition.z, 45, false); // Draws the circular manhole texture on top
  drawManholeCoverSurface(manholeCoverWorldPosition.x, 79.9, manholeCoverWorldPosition.z, 45, true); // Draws the circular manhole texture on the underside
  if (isRoomB) drawVendingSunbeam();
}

// Tile the grass photograph across the first garden's ground.
function drawGrassFloor() {
  push();
  translate(0, 80, cameraRouteStartDepth - 550);
  rotateX(HALF_PI);
  noStroke();
  textureMode(NORMAL);
  textureWrap(REPEAT, REPEAT);
  tint(173, 126, 118);
  texture(grassTexture);
  beginShape(TRIANGLE_STRIP);
  vertex(-6000, -10000, 0, 0, 0);
  vertex(6000, -10000, 0, 10, 0);
  vertex(-6000, 10000, 0, 0, 10);
  vertex(6000, 10000, 0, 10, 10);
  endShape();
  textureWrap(CLAMP, CLAMP);
  pop();
}

// Draw the second garden's teal water and slowly scroll its texture.
function drawWaterFloor() {
  let textureOffset = (millis() * 0.00002) % 1;
  push();
  translate(0, 80, cameraRouteStartDepth - 550);
  rotateX(HALF_PI);
  noStroke();
  textureMode(NORMAL);
  textureWrap(REPEAT, REPEAT);
  texture(waterTexture);
  beginShape(TRIANGLE_STRIP);
  vertex(-6000, -10000, 0, textureOffset, 0);
  vertex(6000, -10000, 0, 10 + textureOffset, 0);
  vertex(-6000, 10000, 0, textureOffset, 10);
  vertex(6000, 10000, 0, 10 + textureOffset, 10);
  endShape();
  textureWrap(CLAMP, CLAMP);
  pop();
}

// Arrange shrubs in staggered rings around the garden.
function drawGardenShrubLine() {
  for (let rowIndex = 0; rowIndex < GARDEN_SHRUB_RING_RADII.length; rowIndex++) {
    let rowRadius = GARDEN_SHRUB_RING_RADII[rowIndex];
    let rowOffset = rowIndex * 0.5;

    for (let shrubIndex = 0; shrubIndex < GARDEN_SHRUB_COUNT_PER_ROW; shrubIndex++) {
      let variationIndex = shrubIndex + rowIndex * GARDEN_SHRUB_COUNT_PER_ROW;
      let progress = (shrubIndex + rowOffset) / GARDEN_SHRUB_COUNT_PER_ROW;
      let angle = TWO_PI * (progress + Math.sin(variationIndex * 9.17) * 0.003);
      let radius = rowRadius + Math.sin(variationIndex * 5.31) * 8;
      let shrubX = GARDEN_TREE_RING_CENTER_X + radius * Math.cos(angle);
      let shrubDepth = cameraRouteStartDepth + GARDEN_TREE_RING_CENTER_DEPTH + radius * Math.sin(angle);
      drawGardenShrub(shrubX, shrubDepth, variationIndex);
    }
  }
}

// Draw one shaded clump of leaves for a tree or shrub.
function drawLeafCluster(x, y, z, radius, height, color, shade) {
  push();
  translate(x, y, z);
  scale(1, height, 0.92);
  fill(color[0] * shade, color[1] * shade, color[2] * shade);
  sphere(radius, 8, 5);
  pop();
}

// Build a shrub from overlapping leaf clusters of different sizes.
function drawGardenShrub(shrubX, shrubDepth, shrubIndex) {
  const variation = (Math.sin(shrubIndex * 6.17) + 1) / 2;
  const radius = 57 + variation * 25;
  const color = GARDEN_FOLIAGE_PALETTE[shrubIndex % GARDEN_FOLIAGE_PALETTE.length];
  push();
  translate(shrubX, 80, shrubDepth);
  rotateY(shrubIndex * 2.4);
  noStroke();
  drawLeafCluster(0, -radius * 0.82, 0, radius, 0.83, color, 0.97);
  drawLeafCluster(-radius * 0.72, -radius * 0.48, radius * 0.18, radius * 0.72, 0.71, color, 0.76);
  drawLeafCluster(radius * 0.67, -radius * 0.62, -radius * 0.28, radius * 0.73, 0.88, color, 1.12);
  pop();
}

// Arrange varied trees in rings around the garden.
function drawGardenTreeLine() {
  for (let rowIndex = 0; rowIndex < GARDEN_TREE_RING_RADII.length; rowIndex++) {
    let rowRadius = GARDEN_TREE_RING_RADII[rowIndex];
    let rowOffset = rowIndex / GARDEN_TREE_RING_RADII.length;

    for (let treeIndex = 0; treeIndex < GARDEN_TREE_COUNT_PER_ROW; treeIndex++) {
      let variationIndex = treeIndex + rowIndex * GARDEN_TREE_COUNT_PER_ROW;
      let progress = (treeIndex + rowOffset) / GARDEN_TREE_COUNT_PER_ROW;
      let angle = TWO_PI * (progress + Math.sin(variationIndex * 12.9898) * 0.004);
      let radius = rowRadius + Math.sin(variationIndex * 7.13) * 12;
      let treeX = GARDEN_TREE_RING_CENTER_X + radius * Math.cos(angle);
      let treeDepth = cameraRouteStartDepth + GARDEN_TREE_RING_CENTER_DEPTH + radius * Math.sin(angle);
      drawGardenTree(treeX, treeDepth, variationIndex);
    }
  }
}

// Draw a trunk, branches, and layered leaf clusters.
function drawGardenTree(treeX, treeDepth, treeIndex) {
  const variation = (Math.sin(treeIndex * 8.31) + 1) / 2;
  const trunk = 96 + variation * 52;
  const crown = 48 + variation * 23;
  const bark = 61 + variation * 32;
  const color = GARDEN_FOLIAGE_PALETTE[(treeIndex * 5 + 2) % GARDEN_FOLIAGE_PALETTE.length];

  push();
  translate(treeX, 80, treeDepth);
  rotateY(treeIndex * 2.4);
  rotateZ(Math.sin(treeIndex * 2.7) * 0.07);
  scale(1, GARDEN_TREE_HEIGHT_SCALE, 1);
  noStroke();
  fill(bark, bark * 0.76, bark * 0.56);
  push();
  translate(0, -trunk * 0.5, 0);
  cylinder(10 + variation * 5, trunk, 7, 1);
  pop();
  for (const direction of [-1, 1]) {
    push();
    translate(direction * crown * 0.28, -trunk * 0.8, 0);
    rotateZ(direction * 0.58);
    cylinder(5 + variation * 2, crown * 0.96, 6, 1);
    pop();
  }
  drawLeafCluster(-crown * 0.65, -trunk * 1.03, crown * 0.17, crown * 0.78, 0.75, color, 0.82);
  drawLeafCluster(crown * 0.58, -trunk * 1.09, -crown * 0.32, crown * 0.82, 0.81, color, 1.08);
  drawLeafCluster(crown * 0.14, -trunk * 1.13, crown * 0.49, crown * 0.77, 0.69, color, 0.93);
  drawLeafCluster(-crown * 0.12, -trunk * 1.32, -crown * 0.08, crown * 0.86, 0.82, color, 1.17);
  pop();
}

// The front faces negative X. On this face, increasing Z moves to the right.
const VENDING_FRONT_WIDTH = 116;
const VENDING_SCREEN = { x: -VENDING_MACHINE_WIDTH / 2 - 3, y: -2, z: -19, height: 111, width: 67 };
let vendingLabels;

// Render a printed label once so the cabinet can use it as a texture.
function makeVendingLabel(text, width, height, size, background) {
  const label = createGraphics(width, height);
  label.pixelDensity(1);
  label.background(background);
  label.fill(255);
  label.noStroke();
  label.textFont("Arial");
  label.textAlign(CENTER, CENTER);
  label.textSize(size);
  label.text(text, width / 2, height / 2);
  return label;
}

// Place a label on the front of the cabinet.
function drawVendingLabel(label, x, y, z, width, height) {
  push();
  translate(x, y, z);
  rotateY(-HALF_PI);
  texture(label);
  plane(width, height);
  pop();
}

// Draw one solid rectangular piece of the vending machine.
function vendingPart(x, y, z, depth, height, width, color) {
  push();
  translate(x, y, z);
  fill(...color);
  box(depth, height, width);
  pop();
}

// Draw the front cabinet, flashing screen, and recessed dispenser.
function drawVendingMachineBox() {
  if (!vendingLabels) {
    vendingLabels = {
      shop: makeVendingLabel("GARDEN SUPPLIES", 540, 72, 48, "#bd1919"),
      browse: makeVendingLabel("TOUCH SCREEN TO BROWSE", 540, 68, 36, "#24262a"),
      dispense: makeVendingLabel("DISPENSER", 272, 72, 40, "#24262a"),
      tray: makeVendingLabel("DRIP TRAY", 272, 68, 35, "#24262a")
    };
  }

  const position = getVendingMachineWorldPosition();
  push();
  translate(position.x, 80 - VENDING_MACHINE_HEIGHT / 2, position.z);
  noStroke();
  fill(226, 29, 24);
  box(VENDING_MACHINE_WIDTH, VENDING_MACHINE_HEIGHT, VENDING_FRONT_WIDTH);

  const front = -VENDING_MACHINE_WIDTH / 2;
  vendingPart(front - 0.5, 0, -19, 2, 144, 75, [31, 33, 37]);
  vendingPart(front - 1.5, -65, -19, 2, 11, 68, [206, 27, 23]);
  vendingPart(front - 1.5, 65, -19, 2, 12, 68, [34, 36, 40]);
  vendingPart(front - 1, -1, 19, 2, 145, 3, [33, 35, 39]);
  vendingPart(front - 1, 72, 0, 3, 6, 115, [29, 30, 34]);

  vendingPart(front - 1, 3, 38, 3, 70, 32, [168, 173, 178]);
  vendingPart(front - 3, 4, 38, 2, 48, 26, [30, 34, 39]);
  vendingPart(front - 6, -14, 38, 8, 12, 25, [135, 143, 150]);
  vendingPart(front - 9, -6, 38, 7, 6, 7, [71, 76, 82]);
  vendingPart(front - 7, 26, 38, 12, 4, 27, [138, 143, 148]);
  for (let z = 28; z <= 48; z += 4) {
    vendingPart(front - 8, 23.8, z, 10, 1, 1, [50, 54, 59]);
  }
  vendingPart(front - 2, -49, 38, 3, 9, 17, [28, 31, 36]);
  vendingPart(front - 4, -49, 38, 1, 3, 12, [153, 201, 192]);

  drawVendingLabel(vendingLabels.shop, front - 2.6, -65, -19, 65, 9);
  drawVendingLabel(vendingLabels.browse, front - 2.6, 65, -19, 65, 9);
  drawVendingLabel(vendingLabels.dispense, front - 3, -29, 38, 27, 7);
  drawVendingLabel(vendingLabels.tray, front - 3, 33, 38, 27, 7);

  push();
  translate(VENDING_SCREEN.x, VENDING_SCREEN.y, VENDING_SCREEN.z);
  const brightness = getVendingButtonBrightness(millis());
  emissiveMaterial(255 * brightness, 145 * brightness, 38 * brightness);
  box(3, VENDING_SCREEN.height, VENDING_SCREEN.width);
  pop();
  pop();
}

// Convert the water garden door's route coordinates to world coordinates.
function getGardenDoorPosition() {
  return { x: ROOM_B_DOOR.x, z: cameraRouteStartDepth + ROOM_B_DOOR.z };
}

// Draw the door facing the approach and apply its photo to the visible side.
function drawGardenDoor() {
  const door = getGardenDoorPosition();
  const { depth, height, width } = ROOM_B_DOOR;
  push();
  translate(door.x, 90 - height / 2, door.z);
  rotateY(ROOM_B_DOOR_ANGLE);
  noStroke();
  fill(113, 79, 53);
  box(width, height, depth);
  translate(0, 0, depth / 2 + 0.2);
  if (gardenDoorTexture) texture(gardenDoorTexture);
  plane(width, height);
  pop();
}

// Draw the back of the vending machine with vents and a service panel.
function drawWaterGardenMachine() {
  const position = getVendingMachineWorldPosition();
  const back = -VENDING_MACHINE_WIDTH / 2;
  push();
  translate(position.x, 80 - VENDING_MACHINE_HEIGHT / 2, position.z);
  noStroke();
  fill(193, 29, 21);
  box(VENDING_MACHINE_WIDTH, VENDING_MACHINE_HEIGHT, VENDING_FRONT_WIDTH);
  vendingPart(back - 1, -4, 0, 3, 133, 108, [99, 101, 101]);
  vendingPart(back - 3, 43, 0, 3, 43, 103, [42, 43, 41]);
  for (let y = 28; y <= 57; y += 5) {
    vendingPart(back - 5, y, 0, 2, 2, 88, [83, 87, 86]);
  }
  vendingPart(back - 3, -46, -33, 2, 16, 24, [209, 207, 194]);
  for (const y of [-63, 18]) {
    for (const z of [-49, 49]) {
      vendingPart(back - 3, y, z, 2, 3, 3, [179, 181, 176]);
    }
  }
  vendingPart(back - 1, 71, 0, 5, 8, 113, [35, 34, 32]);
  pop();
}

// Draw the four transparent sides of the sunlight above the machine.
function drawVendingSunbeam() {
  const position = getVendingMachineWorldPosition();
  const baseX = VENDING_MACHINE_WIDTH / 2;
  const baseZ = VENDING_FRONT_WIDTH / 2;
  const topX = baseX * 1.27;
  const topZ = baseZ * 1.27;
  const bottomY = 80 - VENDING_MACHINE_HEIGHT;
  const topY = bottomY - 420;
  const bottom = [[-baseX, -baseZ], [baseX, -baseZ], [baseX, baseZ], [-baseX, baseZ]];
  const top = [[-topX, -topZ], [topX, -topZ], [topX, topZ], [-topX, topZ]];

  push();
  translate(position.x, 0, position.z);
  noLights();
  noStroke();
  // Draw the four translucent sides over the opaque garden.
  const gl = drawingContext;
  gl.depthMask(false);
  try {
    for (let side = 0; side < 4; side++) {
      const next = (side + 1) % 4;
      fill(255, 244, 151, side % 2 === 0 ? 160 : 190);
      beginShape();
      vertex(bottom[side][0], bottomY, bottom[side][1]);
      vertex(bottom[next][0], bottomY, bottom[next][1]);
      vertex(top[next][0], topY, top[next][1]);
      vertex(top[side][0], topY, top[side][1]);
      endShape(CLOSE);
    }
  } finally {
    gl.depthMask(true);
    pop();
  }
}

function getVendingButtonBrightness(elapsedMilliseconds) { // Returns the button brightness for the current flash-cycle time
  let cyclePercent = (elapsedMilliseconds % VENDING_BUTTON_FLASH_DURATION) / VENDING_BUTTON_FLASH_DURATION * 100;
  for (let frameIndex = 1; frameIndex < VENDING_BUTTON_FLASH_KEYFRAMES.length; frameIndex++) {
    let previousFrame = VENDING_BUTTON_FLASH_KEYFRAMES[frameIndex - 1];
    let nextFrame = VENDING_BUTTON_FLASH_KEYFRAMES[frameIndex];
    if (cyclePercent <= nextFrame.percent) {
      let frameProgress = (cyclePercent - previousFrame.percent) / (nextFrame.percent - previousFrame.percent);
      return previousFrame.brightness + (nextFrame.brightness - previousFrame.brightness) * frameProgress;
    }
  }
  return 1;
}

// Place the correct sky image on a distant plane facing the camera.
function drawGardenSky(isRoomB) {
  let skyDistanceFromCamera = 5000; // Places the sky plane 5000 units away from the camera
  let horizontalViewScale = cos(cameraVerticalAngle); // Adjusts the forward distance for vertical camera tilt
  let skyCenterX = cameraHorizontalPosition + sin(cameraHorizontalAngle) * horizontalViewScale * skyDistanceFromCamera; // Calculates the sky's horizontal center in front of the camera
  let skyCenterY = cameraVerticalPosition - sin(cameraVerticalAngle) * skyDistanceFromCamera;
  let skyCenterZ = cameraDepthPosition - cos(cameraHorizontalAngle) * horizontalViewScale * skyDistanceFromCamera;

  push();
  translate(skyCenterX, skyCenterY, skyCenterZ); // Moves the sky plane to the calculated distant point
  rotateY(-cameraHorizontalAngle); // Rotates sky horizontally so it always faces the camera
  rotateX(-cameraVerticalAngle); // Rotates sky vertically so it always faces the camera
  noStroke();
  if (isRoomB) {
    texture(otherDawnSkyTexture);
  } else {
    tint(179, 113, 118);
    texture(duskSkyTexture);
  }
  // p5 1.11.3 projects the full canvas at its default eye distance of 800.
  const visibleScale = skyDistanceFromCamera / 800 * 1.02;
  const sky = isRoomB ? otherDawnSkyTexture : duskSkyTexture;
  const aspect = sky.width / sky.height;
  const planeHeight = visibleScale * Math.max(height, width / aspect);
  plane(planeHeight * aspect, planeHeight);
  pop();
}

// Draw the manhole walls and, in the grass garden, the entry walls.
function drawGardenWalls(manholeWallsOnly) {
  push();
  noStroke();
  texture(concreteWallTexture);

  push();
  translate(FRONT_WALL_CENTER_X, -10, cameraRouteStartDepth + FRONT_WALL_DEPTH); // Positions the front-facing wall
  box(FRONT_WALL_WIDTH, GARDEN_WALL_HEIGHT, GARDEN_WALL_THICKNESS); // Draws front wall as a 3D box
  pop();

  push();
  translate(SIDE_WALL_X, -10, cameraRouteStartDepth + SIDE_WALL_CENTER_DEPTH); // Positions the right-side corridor wall
  box(GARDEN_WALL_THICKNESS, GARDEN_WALL_HEIGHT, SIDE_WALL_LENGTH); // Draws the right wall as a 3D box
  pop();

  if (manholeWallsOnly) {
    pop();
    return;
  }

  push();
  translate(STARTING_WALL_X, -10, cameraRouteStartDepth + STARTING_WALL_DEPTH);
  box(STARTING_WALL_LENGTH, GARDEN_WALL_HEIGHT, GARDEN_WALL_THICKNESS);
  pop();

  push();
  translate(STARTING_OPPOSITE_WALL_X, -10, cameraRouteStartDepth + STARTING_OPPOSITE_WALL_DEPTH);
  box(STARTING_OPPOSITE_WALL_LENGTH, GARDEN_WALL_HEIGHT, GARDEN_WALL_THICKNESS);
  pop();
  pop();
}

function drawManholeCoverSurface(capCenterX, capCenterY, capCenterZ, manholeCoverRadius, isBottomManholeSurface) { // Draws the circular textured cap on the top or bottom of the manhole
  push();
  translate(capCenterX, capCenterY, capCenterZ);
  rotateX(isBottomManholeSurface ? -HALF_PI : HALF_PI); // Rotates flat horizontally, flipping orientation if it's the bottom cap
  noStroke();
  texture(circularManholeTexture); // Applies the circular-cropped manhole texture
  plane(manholeCoverRadius * 2, manholeCoverRadius * 2); // Draws a square plane whose diameter matches the cylinder
  pop();
}

// Use the hidden picking canvas to identify which 3D object was clicked.
function mousePressed() {
  if (isImageSequencePlaying) return; // Prevents clicks from triggering the cylinder transition during the slideshow
  if ((activeSceneNumber !== SCENE.GRASS_GARDEN && activeSceneNumber !== SCENE.WATER_GARDEN) ||
      isWhiteFlashTransitioning ||
      cameraRouteDistance < getSelectedCameraRouteLength()) {
    return;
  }

  clickDetectionCanvas.background(0); // Clears the hidden picking buffer to solid black
  let cameraFacingPoint = getPointCameraFaces(); // Gets the point currently in front of the camera
  clickDetectionCanvas.camera(cameraHorizontalPosition, cameraVerticalPosition, cameraDepthPosition, cameraFacingPoint.x, cameraFacingPoint.y, cameraFacingPoint.z, 0, 1, 0); // Matches the click-detection camera to the visible camera
  clickDetectionCanvas.noLights();
  clickDetectionCanvas.noStroke();
  clickDetectionCanvas.fill(255, 0, 0); // Paints the clickable hitbox pure solid red

  clickDetectionCanvas.push();
  if (selectedCameraRoute === "vending") { // Tests the vending machine when following the new route
    let vendingMachineWorldPosition = getVendingMachineWorldPosition(); // Gets the vending machine's world-space location
    clickDetectionCanvas.translate(vendingMachineWorldPosition.x, 80 - VENDING_MACHINE_HEIGHT / 2, vendingMachineWorldPosition.z); // Aligns the hidden hitbox with the visible machine
    clickDetectionCanvas.fill(0);
    clickDetectionCanvas.box(VENDING_MACHINE_WIDTH, VENDING_MACHINE_HEIGHT, VENDING_FRONT_WIDTH);
    clickDetectionCanvas.fill(255, 0, 0);
    clickDetectionCanvas.translate(VENDING_SCREEN.x, VENDING_SCREEN.y, VENDING_SCREEN.z);
    clickDetectionCanvas.box(3, VENDING_SCREEN.height, VENDING_SCREEN.width);
  } else if (selectedCameraRoute === "swamp") {
    clickDetectionCanvas.translate(SWAMP_SIGN_X, -31, cameraRouteStartDepth + SWAMP_SIGN_Z);
    clickDetectionCanvas.box(5, 49, 128);
  } else if (selectedCameraRoute === "roomB") {
    const door = getGardenDoorPosition();
    clickDetectionCanvas.translate(door.x, 90 - ROOM_B_DOOR.height / 2, door.z);
    clickDetectionCanvas.rotateY(ROOM_B_DOOR_ANGLE);
    clickDetectionCanvas.box(ROOM_B_DOOR.width, ROOM_B_DOOR.height, ROOM_B_DOOR.depth);
  } else { // Tests the manhole when following the original route
    let manholeCoverWorldPosition = getManholeCoverWorldPosition(); // Gets the manhole's 3D coordinates
    clickDetectionCanvas.translate(manholeCoverWorldPosition.x, 77.5, manholeCoverWorldPosition.z); // Places the hidden click target over the manhole
    clickDetectionCanvas.cylinder(45, 5); // Draws the invisible red hitbox cylinder matching the manhole
  }
  clickDetectionCanvas.pop();
  if (red(clickDetectionCanvas.get(mouseX, mouseY)) > 128) { // Checks if the pixel under the mouse cursor is red
    // Only the colored object under the cursor can open the next scene.
    if (selectedCameraRoute === "vending") fadeToScene("shop", "#fff");
    else if (selectedCameraRoute === "roomB") fadeToScene("windowStudy", "#000");
    else if (selectedCameraRoute === "swamp") fadeToScene("swamp", "#000");
    else fadeToScene("manholeScene", "#000");
  }
}

// Fade to a solid color before switching to another scene.
function fadeToScene(destination, color) {
  sceneToShowAfterFlash = destination;
  sceneFadeColor = color;
  whiteFlashDirection = 1;
  isWhiteFlashTransitioning = true;
}

// Open the hand animation from a successful purchase.
function startDispensingFromShop() {
  if (activeSceneNumber === SCENE.SHOP && !isWhiteFlashTransitioning) {
    fadeToScene("dispensing", "#fff");
  }
}

// Send Retry to the title screen or to the final 404 page.
function restartArchive() {
  if (activeSceneNumber === SCENE.BLOCKED_ENTRY) {
    showArchiveNotFound();
    return;
  }
  if ((activeSceneNumber !== SCENE.WINDOW_ROOM && activeSceneNumber !== SCENE.SWAMP) || isWhiteFlashTransitioning) return;
  if (activeSceneNumber === SCENE.SWAMP) shopVisits = 0;
  fadeToScene("restart", "#000");
}

// Restore the initial camera and title while keeping the archive visit count.
function resetArchiveToTitle() {
  if (gardenNavigationHint) gardenNavigationHint.hidden = true;
  if (windowRoomRestartTimer !== null) {
    clearTimeout(windowRoomRestartTimer);
    windowRoomRestartTimer = null;
  }

  if (swampRetryTimer != null) clearTimeout(swampRetryTimer);
  swampRetryTimer = null;
  if (swampRetryButton) swampRetryButton.hidden = true;
  windowRoomRestartButton.hidden = true;
  windowStudyElement.hidden = true;
  windowRoomElement.hidden = true;
  shopPageElement.hidden = true;
  activeSceneNumber = SCENE.GRASS_GARDEN;
  selectedCameraRoute = "vending";
  cameraRouteDistance = 0;
  cameraRouteStartDepth = (height / 2) / tan(PI / 6);
  cameraDepthPosition = cameraRouteStartDepth;
  cameraVerticalPosition = CAMERA_EYE_HEIGHT;
  cameraVerticalAngle = 0;
  hasCameraRouteStarted = false;
  cameraRouteArrivalTime = null;
  gardenRevealPauseStartTime = null;
  let startingPosition = getCameraRoutePosition(0);
  cameraHorizontalPosition = startingPosition.x;
  cameraDepthPosition = startingPosition.z;
  cameraHorizontalAngle = getCameraRouteAngle(0);
  isImageSequencePlaying = true;
  archiveTitleAnimation?.cancel();
  imageSequenceOverlay.hidden = true;
  archiveTitlePage.hidden = false;
  archiveBeginButton.disabled = false;
}

// Fade over the current scene, switch at full opacity, then reveal the destination.
function updateWhiteFlashTransition() { // Animates the white flash fade-in, room swap, and fade-out
  if (!isWhiteFlashTransitioning) return; // Exits if no transition is active

  const slowBlackout = ["windowStudy", "windowRoom", "swamp"].includes(sceneToShowAfterFlash);
  const slowReveal = [SCENE.WINDOW_STUDY, SCENE.WINDOW_ROOM, SCENE.SWAMP].includes(activeSceneNumber);
  let fadeStep = 12;
  if (slowBlackout) {
    fadeStep = 255 * deltaTime / 650;
  } else if (slowReveal && whiteFlashDirection === -1) {
    fadeStep = 255 * deltaTime / 1600;
  }
  whiteFlashOpacity += fadeStep * whiteFlashDirection;

  if (activeSceneNumber === SCENE.MANHOLE) {
    manholeScene.setFade(sceneFadeColor, Math.min(1, whiteFlashOpacity / 255));
  } else if (activeSceneNumber === SCENE.DISPENSER) {
    dispensingScene.setFade(sceneFadeColor, Math.min(1, whiteFlashOpacity / 255));
  }

  // Change the scene while the fade fully covers the screen.
  if (whiteFlashOpacity >= 255) { // Checks if the screen has reached 100% solid white
    whiteFlashOpacity = 255; // Clamps opacity at maximum (255)
    if (sceneToShowAfterFlash === "shop") { // Opens the 2D shop after clicking the vending machine
      activeSceneNumber = SCENE.SHOP; // Marks the shop page as the active screen
      shopVisits++;
      shopKeyButton.disabled = shopVisits > 1;
      shopKeyButton.textContent = shopVisits > 1 ? "Out of Stock" : "Purchase";
      shopKeyButton.setAttribute("aria-label", shopVisits > 1 ? "Key out of stock" : "Purchase Key");
      shopPageElement.hidden = false; // Shows the 2D shop and its three colored objects
    } else if (sceneToShowAfterFlash === "dispensing") {
      activeSceneNumber = SCENE.DISPENSER;
      shopPageElement.hidden = true;
      dispensingScene.setFade(sceneFadeColor, 1);
      dispensingScene.play(function () {
        fadeToScene(purchasedShopProduct?.id === "key" ? "manhole" : "afterGills", "#000");
      });
    } else if (sceneToShowAfterFlash === "manhole" || sceneToShowAfterFlash === "afterGills") {
      whiteFlashOverlay.style.backgroundColor = sceneFadeColor;
      whiteFlashOverlay.style.opacity = 1;
      dispensingScene.hide(); // Returns to the garden at the original route's starting position
      if (sceneToShowAfterFlash === "afterGills") startSwampRoute();
      else startOriginalManholeRoute();
      activeSceneNumber = SCENE.GRASS_GARDEN; // Reveals the 3D garden
      shopPageElement.hidden = true; // Hides the 2D shop overlay
    } else if (sceneToShowAfterFlash === "manholeScene") {
      activeSceneNumber = SCENE.MANHOLE;
      manholeScene.open();
      manholeScene.setFade(sceneFadeColor, 1);
    } else if (sceneToShowAfterFlash === "roomB") {
      whiteFlashOverlay.style.backgroundColor = sceneFadeColor;
      whiteFlashOverlay.style.opacity = 1;
      manholeScene.close();
      startRoomBRoute();
      activeSceneNumber = SCENE.WATER_GARDEN;
      shopPageElement.hidden = true;
    } else if (sceneToShowAfterFlash === "restart") {
      resetArchiveToTitle();
    } else if (slowBlackout) {
      if (windowBlackoutUntil === null) windowBlackoutUntil = millis() + 250;
      if (millis() < windowBlackoutUntil) return;
      windowBlackoutUntil = null;
      if (sceneToShowAfterFlash === "swamp") {
        enterSwamp();
      } else if (sceneToShowAfterFlash === "windowStudy") {
        activeSceneNumber = SCENE.WINDOW_STUDY;
        windowStudyWindow.disabled = true;
        windowStudyElement.hidden = false;
      } else {
        activeSceneNumber = SCENE.WINDOW_ROOM;
        windowStudyElement.hidden = true;
        windowRoomElement.hidden = false;
        windowRoomRestartButton.hidden = true;
        if (windowRoomRestartTimer !== null) clearTimeout(windowRoomRestartTimer);
        windowRoomRestartTimer = setTimeout(function () {
          if (activeSceneNumber === SCENE.WINDOW_ROOM && !windowRoomElement.hidden) {
            windowRoomRestartButton.hidden = false;
          }
          windowRoomRestartTimer = null;
        }, WINDOW_ROOM_RESTART_BUTTON_DELAY);
      }
      shopPageElement.hidden = true;
    }
    sceneToShowAfterFlash = null; // Clears the completed scene-change request
    whiteFlashDirection = -1; // Reverses direction so the white flash begins fading out
  }

  if (whiteFlashOpacity <= 0 && whiteFlashDirection === -1) { // Checks if the flash has completely faded back to transparent
    whiteFlashOpacity = 0; // Clamps opacity at minimum (0)
    isWhiteFlashTransitioning = false; // Marks the transition as complete
    fadeToWater = false;
    if (activeSceneNumber === SCENE.WINDOW_STUDY) {
      windowStudyWindow.disabled = false;
      windowStudyWindow.focus({ preventScroll: true });
    } else if (activeSceneNumber === SCENE.WINDOW_ROOM) {
      frenchWindowElement.focus({ preventScroll: true });
    }
  }
}

function startOriginalManholeRoute() { // Places the camera at the original route start facing the manhole wall
  selectedCameraRoute = "manhole"; // Selects the original route without the new entry approach
  cameraRouteDistance = 0; // Starts at the beginning of the original path
  hasCameraRouteStarted = false; // Waits for the user to begin walking
  cameraRouteArrivalTime = null; // Clears any previousCurvePoint route arrival timer
  gardenRevealPauseStartTime = null; // Skips the reveal pause because the garden is already visible
  cameraHorizontalPosition = 0; // Places the camera where the original route began
  cameraDepthPosition = cameraRouteStartDepth; // Aligns the camera with the original route's Z origin
  cameraHorizontalAngle = 0; // Faces directly toward the manhole wall
  cameraVerticalAngle = 0; // Starts with the camera level
}

// Place the camera at the beginning of the water garden walk.
function startRoomBRoute() {
  selectedCameraRoute = "roomB";
  cameraRouteDistance = 0;
  hasCameraRouteStarted = false;
  cameraRouteArrivalTime = null;
  gardenRevealPauseStartTime = null;
  cameraVerticalPosition = CAMERA_EYE_HEIGHT;
  cameraVerticalAngle = -atan2(130, 90);
  let startingPosition = getCameraRoutePosition(0);
  cameraHorizontalPosition = startingPosition.x;
  cameraDepthPosition = startingPosition.z;
  cameraHorizontalAngle = PI;
}

function updateWhiteFlashOverlay() { // Updates the HTML overlay's transparency every frame
  whiteFlashOverlay.style.backgroundColor = sceneFadeColor;
  whiteFlashOverlay.style.opacity = whiteFlashOpacity / 255; // Converts 0–255 alpha into CSS 0.0–1.0 opacity
}
// Build the top-down manhole scene and its click-by-click clearing sequence.
function createManholeScene() {
  const scene = document.createElement("dialog");
  scene.setAttribute("aria-label", "Manhole close-up");
  scene.style.cssText = "position:fixed;inset:0;margin:0;padding:0;border:0;width:100vw;height:100dvh;max-width:none;max-height:none;background:#182719;overflow:hidden";
  scene.addEventListener("cancel", function (event) {
    event.preventDefault();
  });
  scene.innerHTML = `
    <div style="position:relative;width:min(100vw, 160vh)">
      <canvas width="800" height="500" tabindex="0" role="button" style="display:block;width:100%;height:auto;outline:none;touch-action:manipulation"></canvas>
    </div>
    <div data-fade aria-hidden="true" style="position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none"></div>
  `;
  document.body.appendChild(scene);

  const canvas = scene.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const holeX = 330;
  const holeY = 250;
  const holeRadius = 130;
  let step = 0;
  let moving = false;
  let coverPosition = 0;
  const fade = scene.querySelector("[data-fade]");

  // Each click darkens the sand until the graphite is revealed.
  const sandColors = ["#eee5bb", "#dfcd91", "#ab9050", "#645426"];
  const actions = [
    "Slide the manhole cover aside",
    "Remove the first half of the pebbles",
    "Remove the remaining pebbles",
    "Brush the sand aside, first pass",
    "Brush the sand aside, second pass",
    "Brush the sand aside, third pass",
    "Clear the graphite, first pass",
    "Clear the graphite, second pass",
    "Clear the graphite, third pass",
    "Clear the graphite, fourth pass",
    "Clear the graphite, fifth pass",
    "Entering the water garden"
  ];

  let seed = 37;
  // Generate repeatable positions so the pebbles and grass stay still between clicks.
  function scatter() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }

  const grassMarks = [];
  for (let i = 0; i < 2500; i++) {
    grassMarks.push([scatter() * 800, scatter() * 500, 2 + scatter() * 7]);
  }

  // Assign each pebble a position in the hole and a new position on the grass.
  const pebbles = [];
  for (let i = 0; i < 170; i++) {
    const angle = scatter() * Math.PI * 2;
    const distance = Math.sqrt(scatter()) * (holeRadius - 9);
    pebbles.push({
      x: holeX + Math.cos(angle) * distance,
      y: holeY + Math.sin(angle) * distance,
      grassX: 61 + scatter() * 350,
      grassY: 391 + scatter() * 78,
      size: 2.8 + scatter() * 4
    });
  }

  // Scatter the grains used to draw the sand and graphite.
  const grains = [];
  for (let i = 0; i < 1050; i++) {
    const angle = scatter() * Math.PI * 2;
    const distance = Math.sqrt(scatter()) * (holeRadius - 2);
    grains.push([
      holeX + Math.cos(angle) * distance,
      holeY + Math.sin(angle) * distance
    ]);
  }

  // Draw a filled circle for the cover, portal, or a pebble.
  function circle(x, y, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function draw() {
    ctx.fillStyle = "#3f5931";
    ctx.fillRect(0, 0, 800, 500);
    if (grassTexture?.canvas) {
      ctx.globalAlpha = 0.7;
      ctx.drawImage(grassTexture.canvas, 0, 0, 800, 500);
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = "#4c293d80";
    ctx.fillRect(0, 0, 800, 500);
    for (let i = 0; i < grassMarks.length; i++) {
      const [x, y, length] = grassMarks[i];
      ctx.fillStyle = i % 2 ? "#afbb5b26" : "#11251135";
      ctx.fillRect(x, y, 1.5, length);
    }

    const sandStage = Math.min(3, Math.max(0, step - 3));
    circle(holeX, holeY, holeRadius + 5, "#262821");
    const portalRadius = holeRadius * Math.max(0, step - 6) / 5;
    const surface = step < 6 ? sandColors[sandStage] : "#383538";
    circle(holeX, holeY, holeRadius, surface);
    if (portalRadius > 0) {
      const sunlight = ctx.createRadialGradient(holeX, holeY, 0, holeX, holeY, portalRadius);
      sunlight.addColorStop(0, "#fffdd6");
      sunlight.addColorStop(0.55, "#fff36a");
      sunlight.addColorStop(1, "#ffd126");
      circle(holeX, holeY, portalRadius, sunlight);
    }

    for (let i = 0; i < grains.length; i++) {
      const [x, y] = grains[i];
      if (step < 6) {
        ctx.fillStyle = i % 2 ? "#fff4ce70" : "#89662560";
      } else {
        const distance = Math.hypot(x - holeX, y - holeY);
        if (distance <= portalRadius + 5 || distance > holeRadius - 8) continue;
        ctx.fillStyle = i % 2 ? "#262529" : "#49494b";
      }
      ctx.fillRect(x, y, step < 6 ? 2 : 6, step < 6 ? 2 : 5);
    }

    for (let i = 0; i < pebbles.length; i++) {
      const pebble = pebbles[i];
      const moved = step >= 3 || (step === 2 && i % 2 === 0);
      const x = moved ? pebble.grassX : pebble.x;
      const y = moved ? pebble.grassY : pebble.y;
      circle(x + 1, y + 1, pebble.size, "#35322a65");
      circle(x, y, pebble.size, i % 3 ? "#fffdf1" : "#e5e2d5");
    }

    const coverX = holeX + 285 * coverPosition;
    const coverY = holeY - 35 * Math.sin(Math.PI * coverPosition);
    circle(coverX + 3, coverY + 6, holeRadius, "#17201690");
    circle(coverX, coverY, holeRadius, "#454848");
    if (circularManholeTexture?.canvas) {
      ctx.drawImage(circularManholeTexture.canvas, coverX - holeRadius, coverY - holeRadius, 260, 260);
      circle(coverX, coverY, holeRadius, "#59374560");
    }
  }

  canvas.addEventListener("click", function (event) {
    const bounds = canvas.getBoundingClientRect();
    const x = (event.clientX - bounds.left) * canvas.width / bounds.width;
    const y = (event.clientY - bounds.top) * canvas.height / bounds.height;
    if (Math.hypot(x - holeX, y - holeY) <= holeRadius + 5) advanceManhole();
  });

  canvas.addEventListener("keydown", function (event) {
    if ((event.key === "Enter" || event.key === " ") && !event.repeat) {
      event.preventDefault();
      advanceManhole();
    }
  });

  // Slide the cover aside, then count the clicks for each material.
  function advanceManhole() {
    if (moving || fadeToWater || isWhiteFlashTransitioning) return;
    if (step === 0) {
      moving = true;
      const start = performance.now();
      // Move the cover along a curved path before enabling the next click.
      function slide(now) {
        const fraction = Math.min(1, (now - start) / 650);
        coverPosition = fraction * fraction * (3 - 2 * fraction);
        draw();
        if (fraction < 1) {
          requestAnimationFrame(slide);
          return;
        }
        moving = false;
        step = 1;
        canvas.setAttribute("aria-label", actions[step]);
      }
      requestAnimationFrame(slide);
    } else if (step < 11) {
      step++;
      canvas.setAttribute("aria-label", actions[step]);
      draw();
      if (step === 11) {
        setTimeout(function () {
          fadeToWater = true;
          whiteFlashOpacity = 0;
          fadeToScene("roomB", "#fff");
        }, 400);
      }
    }
  }

  return {
    open() {
      step = 0;
      coverPosition = 0;
      moving = false;
      canvas.setAttribute("aria-label", actions[step]);
      fade.style.opacity = 0;
      draw();
      scene.showModal();
      scene.style.display = "grid";
      scene.style.placeItems = "center";
      canvas.focus({ preventScroll: true });
    },
    setFade(color, opacity) {
      fade.style.backgroundColor = color;
      fade.style.opacity = opacity;
    },
    close() {
      scene.close();
      scene.style.display = "none";
    }
  };
}

// Build the purchase cutscene and animate the hand and five gel streams.
function createDispensingScene() {
  // Use the project's existing vendingMachine image if available.
  // Try the project's vending-machine image before falling back to a captured frame.
  const imagePaths = [
    "images/vendingMachine.png", "images/vendingMachine.jpg", "images/vendingMachine.jpeg",
    "vendingMachine.png", "vendingMachine.jpg", "vendingMachine.jpeg"
  ];
  let loadedPicture;
  const picture = new Image();
  let imageIndex = 0;
  picture.onload = function () {
    loadedPicture = picture;
  };
  picture.onerror = function () {
    imageIndex++;
    if (imageIndex < imagePaths.length) picture.src = imagePaths[imageIndex];
  };
  picture.src = imagePaths[0];

  const scene = document.createElement("dialog");
  scene.style.cssText = "position:fixed;inset:0;margin:0;padding:0;border:0;width:100vw;height:100dvh;max-width:none;max-height:none;place-items:center;background:#160e0c;overflow:hidden";
  scene.addEventListener("cancel", event => event.preventDefault());
  scene.setAttribute("aria-label", "An open hand reaches under the dispenser. Blue gel touches five fingertips and returns to the nozzle.");

  const canvas = document.createElement("canvas");
  canvas.width = 1000;
  canvas.height = 544;
  canvas.style.cssText = "display:block;width:min(100vw,183.82vh);height:auto";
  scene.appendChild(canvas);
  const fade = document.createElement("div");
  fade.style.cssText = "position:absolute;inset:0;pointer-events:none";
  scene.appendChild(fade);
  document.body.appendChild(scene);

  // Keep a copy of the rendered machine for the cutscene if the photo is unavailable.
  const snapshot = document.createElement("canvas");
  snapshot.width = canvas.width;
  snapshot.height = canvas.height;
  let hasSnapshot = false;
  let backdrop;

  const ctx = canvas.getContext("2d");
  const nozzleX = 673;
  const nozzleY = 332;
  // The palm, wrist and forearm share the nozzle's centerline.
  // These five offsets line up the gel with the fingertips.
  const fingertips = [[-37, 47], [-26, 21], [-9, 10], [10, 16], [38, 57]];
  const palm = new Path2D(
    "M-18 220L-15 126C-16 114 -21 103 -26 94C-31 84 -33 66 -40 52" +
    "C-44 45 -40 41 -36 42C-32 43 -30 47 -29 52L-20 79L-31 26" +
    "C-33 17 -28 14 -24 16C-20 17 -20 23 -19 28L-10 71L-14 17" +
    "C-15 9 -13 5 -9 5C-4 5 -3 10 -3 17L2 69L5 22C5 14 8 10 12 11" +
    "C16 12 16 17 16 24L17 79L32 57C37 49 44 51 44 57C43 63 36 75 30 89" +
    "C26 101 19 111 16 125L18 220Z"
  );
  // Raise the palm and forearm straight beneath the nozzle.
  function drawHand(offset) {
    ctx.save();
    ctx.translate(nozzleX, nozzleY + offset);
    const skin = ctx.createLinearGradient(-39, 35, 31, 135);
    skin.addColorStop(0, "#ad8c83");
    skin.addColorStop(0.48, "#806665");
    skin.addColorStop(1, "#554448");
    ctx.fillStyle = skin;
    ctx.fill(palm);
    ctx.restore();
  }

  // Draw the strands from the nozzle to the five fingertips at the current reach.
  function drawGel(reach) {
    if (reach <= 0) return;
    ctx.lineCap = "round";
    for (const [tipX, tipY] of fingertips) {
      const x = nozzleX + tipX * reach;
      const y = nozzleY + tipY * reach;
      ctx.beginPath();
      ctx.moveTo(nozzleX, nozzleY);
      ctx.lineTo(x, y);
      ctx.strokeStyle = "#648ca4";
      ctx.lineWidth = 4.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, 2 + 3.5 * reach, 0, Math.PI * 2);
      ctx.fillStyle = "#648ca4";
      ctx.fill();
    }
  }

  // Use elapsed time to position the camera, hand, and gel.
  function drawFrame(time) {
    const pushIn = Math.min(1, time / 720);
    const zoom = 1 + 0.38 * pushIn * (2 - pushIn);
    const arrive = Math.min(1, time / 820);
    const leave = Math.max(0, Math.min(1, (time - 1760) / 480));
    const offset = 245 * ((1 - arrive) ** 2 + leave ** 2);

    ctx.save();
    ctx.translate(nozzleX, nozzleY);
    ctx.scale(zoom, zoom);
    ctx.translate(-nozzleX, -nozzleY);
    if (backdrop) {
      ctx.drawImage(backdrop, 0, 0, canvas.width, canvas.height);
    } else {
      ctx.fillStyle = "#471714";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#130f11";
      ctx.fillRect(589, 220, 145, 244);
      ctx.fillStyle = "#4b393e";
      ctx.fillRect(602, 246, 132, 68);
      ctx.fillRect(602, 436, 132, 18);
      ctx.fillStyle = "#231c21";
      ctx.fillRect(nozzleX - 14, nozzleY - 22, 28, 22);
    }
    drawHand(offset);

    // Map each time interval to a progress value clamped between 0 and 1.
    const extension = map(time, 850, 1185, 0, 1, true);
    const retraction = map(time, 1320, 1675, 0, 1, true);
    // Accelerate toward the fingers, then pull back quickly and slow near the nozzle.
    drawGel(extension ** 2.4 * (1 - retraction) ** 2.6);
    ctx.restore();
  }

  return {
    capture(source) {
      if (loadedPicture || hasSnapshot || !source || !source.width || !source.height) return;
      snapshot.getContext("2d").drawImage(source, 0, 0, snapshot.width, snapshot.height);
      hasSnapshot = true;
    },
    setFade(color, opacity) {
      fade.style.backgroundColor = color;
      fade.style.opacity = opacity;
    },
    play(done) {
      backdrop = loadedPicture || (hasSnapshot ? snapshot : null);
      drawFrame(0);
      scene.showModal();
      scene.style.display = "grid";
      let startTime;
      // Play the cutscene on animation frames and continue when it ends.
      function frame(now) {
        if (startTime === undefined) startTime = now;
        const elapsed = now - startTime;
        drawFrame(Math.min(elapsed, 2350));
        if (elapsed < 2350) requestAnimationFrame(frame);
        else done();
      }
      requestAnimationFrame(frame);
    },
    hide() {
      scene.close();
      scene.style.display = "none";
    }
  };
}

// Resume at the machine and follow the quarter-circle path toward the sign.
function startSwampRoute() {
  selectedCameraRoute = "swamp";
  cameraRouteDistance = 0;
  cameraRouteArrivalTime = null;
  gardenRevealPauseStartTime = null;
  hasCameraRouteStarted = false;
  const start = getCameraRoutePosition(0);
  cameraHorizontalPosition = start.x;
  cameraDepthPosition = start.z;
  cameraVerticalPosition = CAMERA_EYE_HEIGHT;
  // Keep the view that the visitor had when they reached the vending machine.
}

// Fill the area behind the machine with a denser stand of trees.
function drawTreesBehindVendingMachine() {
  for (let row = 0; row < 3; row++) {
    for (let tree = 0; tree < 23; tree++) {
      const x = 995 + 89 * row + Math.sin(tree * 2.6 + row) * 22;
      const z = cameraRouteStartDepth - 900 + tree * 53 + row * 16;
      drawGardenTree(x, z, 390 + row * 23 + tree);
    }
  }
}

// Draw the flashing orange sign at the end of the grass garden path.
function drawSwampSign() {
  if (!swampSignLabel) {
    swampSignLabel = createGraphics(640, 245);
    swampSignLabel.pixelDensity(1);
    swampSignLabel.background("#ff7a00");
    swampSignLabel.textFont("Georgia");
    swampSignLabel.textAlign(CENTER, CENTER);
    swampSignLabel.textSize(70);
    swampSignLabel.fill(255);
    swampSignLabel.text("To the Swamp", 320, 122);
  }
  const z = cameraRouteStartDepth + SWAMP_SIGN_Z;
  push();
  translate(SWAMP_SIGN_X, -31, z);
  noStroke();
  fill(59, 44, 34);
  for (const side of [-1, 1]) {
    push();
    translate(1, 66, side * 48);
    box(8, 90, 8);
    pop();
  }
  fill(106, 46, 15);
  box(5, 49, 128);
  pop();

  // An opaque sign face sits in front of the backing, with no mesh strokes.
  push();
  translate(SWAMP_SIGN_X - 4, -31, z);
  rotateY(-HALF_PI);
  noStroke();
  noLights();
  tint(255 * getVendingButtonBrightness(millis()));
  texture(swampSignLabel);
  plane(128, 49);
  pop();
}

// Reset swimming motion and reveal Retry after 30 seconds.
function enterSwamp() {
  activeSceneNumber = SCENE.SWAMP;
  swimHeight = 0;
  swimVelocity = 0;
  swimThrust = 0;
  wasSwimKeyDown = false;
  if (swampRetryButton) swampRetryButton.hidden = true;
  if (swampRetryTimer != null) clearTimeout(swampRetryTimer);
  swampRetryTimer = setTimeout(function () {
    if (activeSceneNumber === SCENE.SWAMP && swampRetryButton) swampRetryButton.hidden = false;
    swampRetryTimer = null;
  }, 30000);
}

// Apply weaker lift at higher altitudes, then let the camera settle back down.
function updateSwampCamera() {
  const up = keyIsDown(UP_ARROW);
  if (!isWhiteFlashTransitioning && up && !wasSwimKeyDown) {
    const lift = map(swimHeight, 0, 480, 1, 0, true);
    swimThrust = Math.min(1800, swimThrust + 1400 * lift);
  }
  wasSwimKeyDown = up;

  const seconds = Math.min(deltaTime, 50) / 1000;
  const buoyancy = swimHeight < 32 && swimVelocity < 0 ? 3 : 1.1;
  const acceleration = swimThrust - 92 - buoyancy * swimVelocity;
  swimVelocity += acceleration * seconds;
  swimThrust *= Math.exp(-4.5 * seconds);
  swimHeight += swimVelocity * seconds;
  if (swimHeight <= 0) {
    swimHeight = 0;
    swimVelocity = Math.max(0, swimVelocity);
  }
  const y = -48 - swimHeight;
  camera(0, y, 220, 0, y + 24, -170, 0, 1, 0);
}

// Draw the dark teal marsh and its outward-moving circular reflections.
function drawSwampWater() {
  // Start circles from several points across the water.
  const rippleCenters = [[-220, 255], [125, 480], [-420, 980], [400, 1120], [50, 1500]];
  push();
  noLights();
  translate(0, 80, -600);
  rotateX(HALF_PI);
  noStroke();
  fill(10, 33, 35);
  plane(3300, 2800);
  // Lift the expanding rings just above the water surface.
  translate(0, 0, 0.4);
  noFill();
  strokeWeight(2.2);
  const time = millis() / 1000;
  for (let i = 0; i < rippleCenters.length; i++) {
    const [x, distance] = rippleCenters[i];
    for (let wave = 0; wave < 4; wave++) {
      const phase = (time / 9 + wave / 4 + i * 0.19) % 1;
      const diameter = 14 + phase * 600;
      const alpha = Math.sin(Math.PI * phase) * (1 - phase) * 190;
      stroke(130, 191, 205, alpha);
      ellipse(x, distance - 600, diameter, diameter, 64);
    }
  }
  pop();
}

// Move small, pulsing fireflies along independent paths above the marsh.
function drawSwampFireflies() {
  const time = millis() / 1000;
  push();
  noLights();
  for (let i = 0; i < 29; i++) {
    const x = ((i * 151 + 83) % 930) - 465 + 23 * Math.sin(time * 0.8 + i * 2.8);
    const y = 48 - ((i * 53) % 170) + 12 * Math.sin(time * 1.15 + i * 1.9);
    const z = 85 - ((i * 127 + 15) % 970) + 18 * Math.cos(time * 0.63 + i * 2.2);
    const pulse = Math.max(0, Math.sin(time * (1.1 + i % 4 * 0.11) + i * 2.1)) ** 2;
    if (pulse < 0.06) continue;
    stroke(208, 245, 124, 38 * pulse);
    strokeWeight(10);
    point(x, y, z);
    stroke(247, 255, 176, 235 * pulse);
    strokeWeight(2.8);
    point(x, y, z);
  }
  pop();
}

// Draw the marsh at night with scattered trees and stars.
function drawSwamp() {
  background(7, 15, 37);
  push();
  noLights();
  for (let i = 0; i < 145; i++) {
    const x = ((i * 719) % 4700) - 2350;
    const y = -320 - ((i * 137) % 2150);
    const z = -2100 - ((i * 109) % 400);
    stroke(147 + i % 81, 172 + i % 68, 244, 160 + i % 96);
    strokeWeight(i % 15 === 0 ? 3 : 1.5);
    point(x, y, z);
  }
  pop();

  drawSwampWater();

  ambientLight(56, 77, 130);
  const trees = [[-106, 80], [114, 71], [-210, -170], [190, -300], [-360, -620], [320, -820], [-110, -1000], [560, -1200]];
  for (let i = 0; i < trees.length; i++) {
    const [x, z] = trees[i];
    drawGardenTree(x, z, 700 + i);
  }
  drawSwampFireflies();
}

// Close the third visit's path with a wall while keeping the original sky.
function drawBlockedEntry() {
  background(74, 47, 54);
  drawGardenSky(false);
  ambientLight(75, 48, 55);
  directionalLight(150, 93, 76, -0.5, 1, -0.35);
  drawGrassFloor();
  drawGardenWalls(false);

  // Use the far end of the shorter wall to close the original passage.
  const endX = STARTING_WALL_X - STARTING_WALL_LENGTH / 2 + GARDEN_WALL_THICKNESS / 2;
  const centerZ = (STARTING_WALL_DEPTH + STARTING_OPPOSITE_WALL_DEPTH) / 2;
  const span = STARTING_OPPOSITE_WALL_DEPTH - STARTING_WALL_DEPTH;
  push();
  translate(endX, -10, cameraRouteStartDepth + centerZ);
  noStroke();
  texture(concreteWallTexture);
  box(GARDEN_WALL_THICKNESS, GARDEN_WALL_HEIGHT, span);
  pop();
}

// Show the 404 page for ten seconds, then cut straight to black.
function showArchiveNotFound() {
  activeSceneNumber = SCENE.NOT_FOUND;
  if (swampRetryButton) swampRetryButton.hidden = true;
  const page = document.createElement("main");
  page.setAttribute("aria-label", "Page not found");
  page.style.cssText = 'position:fixed;inset:0;z-index:1100;padding:8px;background:white;color:black;text-align:left;font:16px "Times New Roman",Times,serif';
  const message = document.createElement("div");
  message.innerHTML = '<h1 style="margin:0.45em 0 0.67em;font: bold 32px Times New Roman, Times, serif">404 Not Found</h1>' +
    '<hr style="margin:0.5em 0;border:0;border-top:1px solid #999">' +
    '<p style="margin:0.7em 0;font-style:italic">Sorry, the page you are looking for cannot be found.</p>';
  page.appendChild(message);
  document.body.appendChild(page);
  setTimeout(function () {
    message.hidden = true;
    page.style.backgroundColor = "#000";
  }, 10000);
}
