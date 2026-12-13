// Draw the kitchen-study and align the still window with the far wall.
function drawWindowStudy(canvas, farWindow, closeUpWindow) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { width, height } = canvas;
  const wood = ["#625149", "#302531", "#786557"];
  const stone = ["#9c8e83", "#665760", "#d1c4b4"];
  const paintedWhite = ["#aca1a1", "#726879", "#e2d6c4"];
  const eyeX = -1.49;
  const leftWall = -4.45;
  const rightWall = 4.45;
  const tableCenter = -0.5;

  // The eye is at the left side of the doorway, looking toward a left-shifted vanishing point.
  function project([x, y, depth]) {
    const scale = 1000 / (depth + 0.08);
    return [490 + (x - eyeX) * scale, 292 + (1.8 - y) * scale];
  }

  function polygon(points, fill, stroke) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }

  function surface(points, fill, stroke) {
    polygon(points.map(project), fill, stroke);
  }

  function shade(x1, y1, x2, y2, light, dark) {
    const gradient = ctx.createLinearGradient(x1, y1, x2, y2);
    gradient.addColorStop(0, light);
    gradient.addColorStop(1, dark);
    return gradient;
  }

  // Draw the end and the visible side of each piece of furniture, then its top.
  function box(left, right, bottom, top, near, far, colors) {
    const side = (left + right) / 2 < eyeX ? right : left;
    surface([[side, bottom, near], [side, bottom, far], [side, top, far], [side, top, near]], colors[1]);
    surface([[left, bottom, near], [right, bottom, near], [right, top, near], [left, top, near]], colors[0]);
    surface([[left, top, near], [right, top, near], [right, top, far], [left, top, far]], colors[2]);
  }

  function panel(x, near, far, bottom, top, color, edge) {
    surface([[x, bottom, near], [x, bottom, far], [x, top, far], [x, top, near]], color, edge);
  }

  // Keep the window centered behind the table, with the close-up frame's aspect ratio.
  const [centerX, sillY] = project([tableCenter, 0.89, 15]);
  const [leftEdge, lintelY] = project([tableCenter - 2.45, 4.13, 15]);
  function fitFarWindow() {
    const style = getComputedStyle(closeUpWindow);
    const border = 2 * parseFloat(style.borderLeftWidth);
    const ratio = (parseFloat(style.width) + border) / (parseFloat(style.height) + border);
    const windowHeight = Math.min(sillY - lintelY, (centerX - leftEdge) * 2 / ratio);
    const windowWidth = windowHeight * ratio;
    Object.assign(farWindow.style, {
      left: `${(centerX - windowWidth / 2) / width * 100}%`,
      top: `${(sillY - windowHeight) / height * 100}%`,
      width: `${windowWidth / width * 100}%`,
      height: `${windowHeight / height * 100}%`
    });
  }
  fitFarWindow();
  window.addEventListener("resize", fitFarWindow);

  // Plaster walls, dark floorboards, and the pool of window light on the floor.
  ctx.fillStyle = shade(0, 0, 0, height, "#191321", "#332a36");
  ctx.fillRect(0, 0, width, height);
  surface([[leftWall, 0, 0], [rightWall, 0, 0], [rightWall, 0, 15], [leftWall, 0, 15]],
          shade(490, 395, 520, 720, "#6b5462", "#302431"));
  surface([[leftWall, 0, 15], [rightWall, 0, 15], [rightWall, 4.7, 15], [leftWall, 4.7, 15]],
          shade(580, 170, 630, 405, "#3b3046", "#635264"));
  panel(leftWall, 0, 15, 0, 4.7, shade(0, 275, 330, 235, "#251d2b", "#514154"));
  panel(rightWall, 0, 15, 0, 4.7, shade(875, 230, 1200, 320, "#49394b", "#2b2130"));
  for (let x = leftWall + 0.3; x < rightWall; x += 0.51) {
    const [nearX, nearY] = project([x, 0, 0]);
    const [farX, farY] = project([x, 0, 15]);
    ctx.beginPath();
    ctx.moveTo(nearX, nearY);
    ctx.lineTo(farX, farY);
    ctx.strokeStyle = "#1a14274d";
    ctx.stroke();
  }
  surface([[-1.7, 0, 14.9], [0.7, 0, 14.9], [1.96, 0, 2], [-2.96, 0, 2]],
          shade(565, 400, 580, 710, "#d7c9df31", "#d7c9df00"));

  // Walnut cupboards and a white stone worktop with a recessed sink.
  const cupboardFront = leftWall + 1.35;
  const upperFront = leftWall + 0.82;
  box(leftWall, cupboardFront, 0, 0.94, 3.8, 13.9, wood);
  box(leftWall, cupboardFront + 0.12, 0.94, 1.05, 3.73, 14, stone);
  box(leftWall, upperFront, 2.33, 4.06, 4.9, 13.9, wood);
  for (let depth = 4; depth + 1.3 < 14; depth += 1.42) {
    panel(cupboardFront + 0.012, depth, depth + 1.3, 0.12, 0.87, "#5b4945", "#322431");
    panel(cupboardFront + 0.02, depth + 0.19, depth + 0.76, 0.71, 0.74, "#ab9985");
  }
  for (let depth = 5; depth + 1.34 < 14; depth += 1.47) {
    panel(upperFront + 0.013, depth, depth + 1.34, 2.42, 4, "#5b4a47", "#322431");
    panel(upperFront + 0.02, depth + 0.16, depth + 0.22, 2.49, 2.73, "#ad9986");
  }
  surface([[-4.20, 1.052, 5.55], [-3.22, 1.052, 5.55], [-3.22, 1.052, 7.3], [-4.20, 1.052, 7.3]],
          "#393642", "#f4dfcc99");
  surface([[-4.06, 1.053, 5.79], [-3.34, 1.053, 5.79], [-3.34, 1.053, 7.12], [-4.06, 1.053, 7.12]],
          "#242534");
  const [tapX, tapY] = project([-4.17, 1.06, 6.7]);
  ctx.beginPath();
  ctx.moveTo(tapX, tapY);
  ctx.bezierCurveTo(tapX - 4, tapY - 48, tapX + 27, tapY - 52, tapX + 29, tapY - 24);
  ctx.strokeStyle = "#b1a5aa";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.lineWidth = 1;

  // Deep shelves and staggered book spines on the right-hand wall.
  const shelfFront = rightWall - 1.05;
  box(shelfFront, rightWall, 0, 4.47, 6.3, 14.8, wood);
  panel(shelfFront - 0.02, 6.45, 14.65, 0.19, 4.31, "#271d2c");
  const bookColors = ["#735050", "#7e6e66", "#484860", "#9e8e75", "#4a514b", "#a07262"];
  for (let row = 0; row < 5; row++) {
    const shelf = 0.23 + row * 0.82;
    for (let i = 0; i < 23; i++) {
      const depth = 6.48 + i * 0.35;
      const bookHeight = 0.39 + (i * 7 + row * 3) % 9 * 0.033;
      const end = depth + 0.23 + (i * 3 + row) % 4 * 0.023;
      panel(shelfFront - 0.05, depth, end, shelf, shelf + bookHeight, bookColors[(i * 5 + row * 3) % bookColors.length]);
      panel(shelfFront - 0.06, depth + 0.02, end - 0.02, shelf + 0.10, shelf + 0.13, "#ded1bc45");
    }
    box(shelfFront - 0.16, shelfFront + 0.22, shelf - 0.075, shelf, 6.35, 14.67, wood);
  }
  for (const depth of [6.31, 9.07, 11.86, 14.62]) {
    box(shelfFront - 0.17, shelfFront + 0.13, 0.14, 4.44, depth, depth + 0.13, wood);
  }

  // The chairs are drawn from back to front around a bare, long white table.
  function chair(x, depth, onRight, cushioned = false) {
    const left = x - 0.35;
    const right = x + 0.35;
    const back = onRight ? right - 0.10 : left;
    for (const legX of [left, right - 0.10]) {
      for (const legDepth of [depth, depth + 0.58]) {
        box(legX, legX + 0.10, 0, 0.49, legDepth, legDepth + 0.10, paintedWhite);
      }
      box(legX, legX + 0.10, 0.18, 0.24, depth + 0.06, depth + 0.62, paintedWhite);
    }
    box(left, right, 0.45, 0.55, depth, depth + 0.68, paintedWhite);
    if (cushioned) drawCushion(left, right, depth);
    for (const postDepth of [depth, depth + 0.58]) {
      box(back, back + 0.10, 0.54, 1.16, postDepth, postDepth + 0.10, paintedWhite);
    }
    box(back - 0.02, back + 0.12, 0.88, 1.18, depth, depth + 0.68, paintedWhite);
  }

  // Small overlapping tufts give the cushion a soft outline and a fleece surface.
  function drawCushion(left, right, depth) {
    const near = depth + 0.08;
    const far = depth + 0.60;
    left += 0.07;
    right -= 0.07;
    surface([[left, 0.63, near], [right, 0.63, near], [right, 0.63, far], [left, 0.63, far]], "#eee9e0");
    for (let row = 0; row <= 6; row++) {
      for (let column = 0; column <= 8; column++) {
        const x = left + (right - left) * column / 8;
        const z = far - (far - near) * row / 6;
        const [px, py] = project([x, 0.62 + 0.018 * Math.sin(row + column), z]);
        ctx.beginPath();
        ctx.ellipse(px, py, 5.1 + column % 3, 2.6 + row % 3, -0.15, 0, Math.PI * 2);
        ctx.fillStyle = ["#fffdf5", "#f7efe7", "#e4ddd8"][(row + column * 2) % 3];
        ctx.fill();
      }
    }
  }

  chair(1.03, 9.1, true);
  chair(-2.00, 6.4, false);
  chair(1.25, 4.35, true, true);
  const tableLeft = tableCenter - 0.94;
  const tableRight = tableCenter + 0.94;
  const tableNear = 3.1;
  const tableFar = 11.7;
  surface([[tableLeft - 0.2, 0, tableNear - 0.25], [tableRight + 0.3, 0, tableNear - 0.25],
           [tableRight + 0.3, 0, tableFar], [tableLeft - 0.2, 0, tableFar]], "#1e14234d");
  for (const x of [tableLeft + 0.12, tableRight - 0.28]) {
    for (const depth of [tableNear + 0.16, tableFar - 0.35]) {
      box(x, x + 0.16, 0, 0.75, depth, depth + 0.17, paintedWhite);
    }
  }
  box(tableLeft, tableRight, 0.73, 0.96, tableNear, tableFar,
      [paintedWhite[0], paintedWhite[1], shade(545, 350, 645, 455, "#eee3d5", "#bab0ba")]);

  // A jamb at the left edge frames the view from the doorway.
  polygon([[0, 0], [66, 0], [56, 720], [0, 720]], shade(0, 350, 66, 350, "#100e1a", "#342735"));
  polygon([[65, 0], [76, 0], [66, 720], [55, 720]], "#594857");
}
