"use strict";

// the "_.Td" function, with non-mutative methods
class Point {
  constructor(x, y) {
    this.x = x;
    this.y = y;
  }
  clone() {
    return new Point(this.x, this.y);
  }
  equals(point) {
    return point && this.x === point.x && this.y === point.y;
  }
  translate(x, y) {
    return new Point(this.x + x, this.y + y);
  }
}

// the "_.Xd" function
class Rectangle {
  constructor(width, height) {
    this.width = width;
    this.height = height;
  }
}

class SpriteSheet {
  constructor(a, b, c) {
    this.path = a;
    this.oa = b;
    this.context = c;
    this.loaded = false;
    this.WB = new Image();
    this.WB.crossOrigin = "Anyonymous";
    this.WB.src = "./img/" + this.path;
    this.WB.addEventListener("load", () => {
      this.loaded = true;
    });
  }
  render(a, b, c, d, e) {
    this.loaded &&
      (this.context.translate(b.x, b.y),
      this.context.rotate(d),
      this.context.drawImage(
        this.WB,
        0,
        this.getHeight() * a,
        this.getWidth(),
        this.getHeight(),
        c.x * e,
        c.y * e,
        this.getWidth() * e,
        this.getHeight() * e,
      ),
      this.context.rotate(-d),
      this.context.translate(-b.x, -b.y));
  }
  getLength() {
    return this.oa;
  }
  getWidth() {
    return this.WB.width;
  }
  getHeight() {
    return this.WB.height / this.oa;
  }
}
let hexTest = /^#(?:[0-9a-f]{3}){1,2}$/i,
  normalizeHexCode = function (a) {
    if (!hexTest.test(a)) throw Error("Couldn't Normalize Hex Code: " + a);
    a.length == 4 && (a = a.replace(/#(.)(.)(.)/, "#$1$1$2$2$3$3"));
    return a.toLowerCase();
  },
  hexToRGB = function (a) {
    // lG
    a = normalizeHexCode(a);
    a = parseInt(a.slice(1), 16);
    return [a >> 16, (a >> 8) & 255, a & 255];
  },
  RGBtoHex = function (a, b, c) {
    // fFd
    a = Number(a);
    b = Number(b);
    c = Number(c);
    if (a != (a & 255) || b != (b & 255) || c != (c & 255))
      throw Error("Couldn't parse RGB to Hex code" + a + "`" + b + "`" + c);
    b = (a << 16) | (b << 8) | c;
    return a < 16
      ? "#" + (16777216 | b).toString(16).slice(1)
      : "#" + b.toString(16);
  },
  RGBArrayToHex = function (a) {
    // kG
    return RGBtoHex(a[0], a[1], a[2]);
  },
  mixColors = function (a, b, c) {
    c = Math.max(Math.min(c, 1), 0);
    return [
      Math.round(b[0] + c * (a[0] - b[0])),
      Math.round(b[1] + c * (a[1] - b[1])),
      Math.round(b[2] + c * (a[2] - b[2])),
    ];
  },
  mixDarken = function (a, b) {
    return mixColors([0, 0, 0], a, b);
  },
  mixLighten = function (a, b) {
    // mFd
    return mixColors([255, 255, 255], a, b);
  };

// the game
class Game {
  _IS_MOBILE = window.matchMedia("(pointer: coarse)").matches;
  isMobile() {
    return this._IS_MOBILE;
  }
  NUMBER_COLORS =
    "#1976D2 #388E3C #D32F2F #671fa2 #de7e00 #0097A7 #424242 #9E9E9E #c93999 #007041 #ec5a2a #811fa2 #968000".split(
      " ",
    );
  MINE_COLORS =
    "#F4C20D #DB3236 #4885ED #ED44B5 #B648F2 #48E6F1 #F4840D #008744".split(
      " ",
    );
  THEME_COLORS = [
    // default
    [
      "#AAD751", // #9fc831
      "#A2D149", // #9ac520
      "#E5C29F",
      "#D7B899",
      "#90CAF9",
      "#83C4F7",
      "#578A34",
      "#4a752c",
      "#87af3a", // #8daf28
      "#AAD751",
      "#A2D149",
    ],
    // bright green
    [
      "#2eb845",
      "#2caf44",
      "#ebd098",
      "#dec691",
      "#90CAF9",
      "#83C4F7",
      "#3b8934",
      "#33762d",
      "#a3af3a",
      "#2eb845",
      "#2caf44",
    ],
    // snowy
    [
      "#deeced",
      "#d1e4e6",
      "#f0e9c7",
      "#e5dfbd",
      "#90CAF9",
      "#83C4F7",
      "#879fa1",
      "#75898a",
      "#87af3a",
      "#AAD751",
      "#A2D149",
    ],
    // night
    [
      "#494351",
      "#443e4c",
      "#432c68",
      "#3d285d",
      "#90CAF9",
      "#83C4F7",
      "#2c2730",
      "#262428",
      "#7850c5",
      "#494351",
      "#443e4c",
    ],

    // rocks (unfinished)
    [
      "#6d7374",
      "#666c6d",
      "#3f3e42",
      "#27292b",
      "#90CAF9",
      "#83C4F7",
      "#4b4b4b",
      "#3f3f3f",
      "#c8c8c8",
      "#6d7374",
      "#666c6d",
    ],
    // beach
    [
      "#f2d78c",
      "#eccd79",
      "#b0b0b0",
      "#acacac",
      "#90CAF9",
      "#83C4F7",
      "#977b26",
      "#725e1d",
      "#af843a",
      "#E5C29F",
      "#D7B899",
    ],
    // fall
    [
      "#ed853b",
      "#e88030",
      "#E5C29F",
      "#D7B899",
      "#90CAF9",
      "#83C4F7",
      "#a34f1f",
      "#8e4311",
      "#af783a",
      "#ed853b",
      "#e88030",
    ],
    // spring
    [
      "#e5a9c7",
      "#df9fbe",
      "#E5C29F",
      "#D7B899",
      "#90CAF9",
      "#83C4F7",
      "#924575",
      "#853c69",
      "#d26dbd",
      "#e5a9c7",
      "#df9fbe",
    ],
    // 10
    [
      "#ecefe1",
      "#e4e7d4",
      "#fee3b3",
      "#f8dcac",
      "#90CAF9",
      "#83C4F7",
      "#949494",
      "#747474",
      "#b6d848",
      "#ebeee0",
      "#d9ddce",
    ],
    // 11
    [
      "#071d07",
      "#051505",
      "#180f07",
      "#070503",
      "#021322",
      "#020e18",
      "#1a2910",
      "#131f0c",
      "#87af3a",
      "#071d07",
      "#051505",
    ],
    // 100
    [
      "#0c222f",
      "#06202f",
      "#3f4f50",
      "#394647",
      "#90CAF9",
      "#83C4F7",
      "#07131a",
      "#050f14",
      "#00ffff",
      "#0c222f",
      "#06202f",
    ],
  ];
  SOUNDS = {
    winner_music: new Audio("audio/win.wav"),
    lose_music: new Audio("audio/lose.wav"),
    win_water_harp: new Audio("audio/win_harp.wav"),

    DIG_REVEAL_BIG: new Audio("audio/big_dig.wav"),
    DIG_REVEAL_ONE: new Audio("audio/one.wav"),
    DIG_REVEAL_TWO: new Audio("audio/two.wav"),
    DIG_REVEAL_THREE: new Audio("audio/three.wav"),
    DIG_REVEAL_FOUR: new Audio("audio/four.wav"),
    DIG_REVEAL_FIVE: new Audio("audio/five.wav"),
    DIG_REVEAL_SIX: new Audio("audio/six.wav"),
    DIG_REVEAL_SEVEN: new Audio("audio/seven.wav"),
    DIG_REVEAL_EIGHT: new Audio("audio/eight.wav"),

    MINE_1: new Audio("audio/mine1.wav"),
    MINE_2: new Audio("audio/mine2.wav"),
    MINE_3: new Audio("audio/mine3.wav"),
    MINE_4: new Audio("audio/mine4.wav"),
    MINE_5: new Audio("audio/mine5.wav"),

    PLANT_FLAG: new Audio("audio/flag.wav"),
    UNPLANT_FLAG: new Audio("audio/unflag.wav"),

    DIG_REVEAL_ZERO: new Audio("audio/zero.wav"),
    DIG_REVEAL_NINE: new Audio("audio/nine.wav"),
    DIG_REVEAL_TEN: new Audio("audio/ten.wav"),
    DIG_REVEAL_ELEVEN: new Audio("audio/eleven.wav"),
    RESET_TEN: new Audio("audio/reset.ogg"),
    TEN_GROW: new Audio("audio/ten-grow.mp3"),

    NINE_INTRO: new Audio("audio/nine-intro.mp3"),
    NINE_LOOP: new Audio("audio/nine-loop.mp3"),

    TEN_INTRO: new Audio("audio/ten-intro.mp3"),
    TEN_LOOP: new Audio("audio/ten-loop.mp3"),

    DIG_REVEAL_NEG_TWO: new Audio("audio/-2.wav"),
    DIG_REVEAL_NEG_THREE: new Audio("audio/-3.wav"),
    DIG_REVEAL_NEG_FOUR: new Audio("audio/-4.wav"),
    DIG_REVEAL_NEG_FIVE: new Audio("audio/-5.wav"),
    DIG_REVEAL_NEG_SIX: new Audio("audio/-6.wav"),
    DIG_REVEAL_NEG_SEVEN: new Audio("audio/-7.wav"),
    DIG_REVEAL_NEG_EIGHT: new Audio("audio/-8.wav"),
  };
  ADVENTURE_MAPS = [
    [
      {
        name: "Flower Pot",
        mineDensity: [0.04, 0.05555, 0.06, 0.08, 0.09],
        width: [5, 6, 7, 7, 8],
        height: [5, 6, 7, 7, 8],
        powerups: 0,
        theme: 0,
      },
      {
        name: "Greenhouse",
        mineDensity: [0.05, 0.07, 0.08, 0.09, 0.1],
        width: [8, 8, 9, 10, 11],
        height: [8, 8, 9, 9, 10],
        powerups: 1,
        theme: 0,
      },
      {
        name: "First Customer",
        mineDensity: [0.07, 0.09, 0.1, 0.11, 0.12],
        width: [10, 9, 12, 11, 13],
        height: [8, 7, 10, 9, 12],
        powerups: 1,
        theme: 1,
      },
      {
        name: "Backyard's Revenge",
        mineDensity: [0.1, 0.12, 0.14, 0.16, 0.17],
        width: [9, 10, 10, 11, 11],
        height: [12, 12, 13, 13, 14],
        theme: 1,
      },
      {
        name: "Lawnmower Paradise",
        mineDensity: [0.11, 0.13, 0.15, 0.17, 0.18],
        width: [12, 14, 12, 12, 13],
        height: [10, 12, 14, 15, 15],
        theme: 2,
      },
      {
        name: "Field Patio",
        mineDensity: [0.12, 0.146, 0.156, 0.167, 0.182],
        width: [11, 11, 11, 11, 11],
        height: [13, 13, 13, 13, 13],
        powerups: 3,
        theme: 2,
      },
      {
        name: "Sun's Set",
        mineDensity: [0.125, 0.15, 0.163, 0.19, 0.193],
        width: [14, 15, 15, 15, 16],
        height: [12, 12, 12, 13, 13],
        powerups: 3,
        theme: 3,
      },
      {
        name: "Midnight Gardening",
        mineDensity: [0.14, 0.16, 0.17, 0.195, 0.205],
        width: [15, 16, 17, 18, 19],
        height: [13, 14, 15, 16, 16],
        powerups: 3,
        theme: 3,
      },
      {
        name: "????SWEEPER",
        mineCount: 50,
        width: 18,
        height: 14,
        powerups: 0,
        theme: 0,
        nine: true,
      },
    ],
  ];
  SET_TIMEOUT(action, time) {
    return window.setTimeout(action, time);
  }
  constructor() {
    this.SOUNDS.winner_music.loop = true;
    this.SOUNDS.lose_music.loop = true;
    this.SOUNDS.NINE_LOOP.loop = true;
    this.SOUNDS.TEN_LOOP.loop = true;
    this.SOUNDS.TEN_GROW.loop = true;
    this.popupTimer = 0;
    this.currentTheme =
      this.THEME_COLORS[localStorage.getItem("savedTheme") || 0];
    this.IS_TITLE_SCREEN = true;
    this.TITLE_SCREEN_PAGE = "main";
    this.cutout = null;
    this.qc = null;
    this.Ud = {};
    this.trueCellSize = 0;
    this.cellSize = 0;
    this.Bd = {};
    this.od = {};
    this.Qe = {};
    this.oa = [];
    this.Qc = 0;
    this.Tk = this.Ij = this.Lc = false;
    this.Va = 0;
    this.didWin = false;
    this.Mb = 0;
    this.highScores = [-1, -1, -1, -1, -1];
    this.flagCount = this.Ao = this.startTime = 0;
    this.startedGame = this.muted = this.Sa = false;
    this.maxTime = 0;
    this.Ba = null;
    this.showingFinishPopup = false;
    this.Yl = true;
    this.wb = [];
    this.Za = [];
    this.specialFx = false;
    this.glowParticles = [];
    this.ob = [];
    this.Ua = [];
    this.Ea = [];
    this.Dc = this.jd = false;
    this.Ce = 0;
    this.closed = true;
    this.Wb = -1;
    this.Zc = this.Yb = this.Bb = 0;
    this.cameraPan = new Point(0, 0);
    this.cameraZoom = 1;
    this.canvas = document.getElementById("canvas");
    this.context = this.canvas.getContext("2d");
    this.powerup = null;
    this.difficulty = 2;
    // cellSize
    this.Ud[1] = 45;
    this.Ud[2] = 30;
    this.Ud[3] = 25;
    this.cellSize = this.Ud[this.difficulty];
    this.trueCellSize = this.Ud[this.difficulty];
    // mine count values
    this.Bd[1] = 10;
    this.Bd[2] = this.isMobile() ? 35 : 40;
    this.Bd[3] = this.isMobile() ? 75 : 99;
    // usable mine count
    this.totalMineCount = this.Bd[this.difficulty];
    this.doubleMines = 0;
    this.antiMines = 0;
    // board sizes
    this.od[1] = new Rectangle(10, 8);
    this.od[2] = new Rectangle(18, 14);
    this.od[3] = new Rectangle(24, 20);
    // board size (used)
    this.Aa = this.od[this.difficulty];
    this.lives = 3;
    this.powerups = [];
    this.coins = 0;
    // ?????
    this.Qe[1] = 80;
    this.Qe[2] = 200;
    this.Qe[3] = 360;
    this.keysPressed = {};
    this.isMobile()
      ? (this.canvas.addEventListener("touchstart", (b) =>
          this._onTouchClick(b),
        ),
        this.canvas.addEventListener("touchmove", (b) => {
          this.closed ||
            (b.preventDefault(),
            (b = new Point(b.clientX, b.clientY - 60)),
            (b = this.getCellFromPixelPosition(b.x, b.y)),
            b === null ||
              this.Ba === null ||
              (this.Ba.x === b.x && this.Ba.y === b.y) ||
              (this.Lc = false));
        }),
        this.canvas.addEventListener("touchend", (b) => {
          this.closed ||
            b.target !== this.canvas ||
            (b.preventDefault(), (this.Lc = false));
        }),
        window.ResizeObserver &&
          new window.ResizeObserver(() => {
            this.resizeWindow();
          }).observe(this.canvas))
      : (this.canvas.addEventListener("mousedown", (b) =>
          this._onMouseClick(b),
        ),
        this.canvas.addEventListener("mouseup", (b) => {
          this.closed ||
            (b.preventDefault(),
            b.button === 0
              ? (this.leftClicking = false)
              : b.button === 2
                ? (this.rightClicking = false)
                : b.button === 1 && (this.readyToChord = false));
        }),
        this.canvas.addEventListener("mousemove", (b) => {
          this.Ab = this.getCellFromPixelPosition(b.offsetX, b.offsetY);
          this.pixelPosition = new Point(b.offsetX, b.offsetY);
        }),
        this.canvas.addEventListener("mouseout", () => {
          this.pixelPosition = null;
          this.Ab = null;
          this.readyToChord = this.rightClicking = this.leftClicking = false;
        }),
        document.addEventListener("keydown", (b) => this.onKeyPressed(b)),
        document.addEventListener("keyup", (b) => {
          if (!this.closed) {
            delete this.keysPressed[b.keyCode];
            switch (b.keyCode) {
              case 17:
                this.Sa = false;
            }
            b.preventDefault();
          }
        }),
        document.addEventListener("wheel", (b) => {
          if (!this.closed) {
            if (b.Ph.deltaMode === 0 && !this.IS_TITLE_SCREEN) {
              if (b.Ph.deltaY) {
                this.cameraZoom += -(Math.sign(b.Ph.deltaY) / 30);
                if (this.cellSize * this.cameraZoom > 60) {
                  this.cameraZoom = Math.max(60 / this.cellSize, 1);
                }
              }
            }
            if (this.cameraZoom < 1) {
              this.cameraZoom = 1;
            }
            this.keepBoardInBounds(this);
            b.preventDefault();
          }
        }),
        this.canvas.addEventListener("contextmenu", (b) => b.preventDefault()),
        window.ResizeObserver &&
          new window.ResizeObserver(() => {
            this.resizeWindow();
          }).observe(this.canvas));
    this.readyToChord = this.rightClicking = this.leftClicking = false;
    this.Xx =
      "//www.gstatic.com/images/icons/material/system/2x/volume_up_white_24dp.png";
    this.tq =
      "//www.gstatic.com/images/icons/material/system/2x/volume_off_white_24dp.png";
    this.Ab = null;
    this.mousePosition = null;
    this.Ca = new Rectangle(0, 0);
    this.Vt = class {
      constructor() {
        this.oa = [];
        this.Ca = this.Ea = 0;
        this.Da = false;
        this.Ba = new Point(0, 0);
        this.Aa = new Map();
      }
      Sua() {
        this.Da = false;
      }
    };
    this.Ll = new Image();
    this.Ll.src = "./img/win_screen.png";
    this.Ah = new Image();
    this.Ah.src = "./img/lose_screen.png";
    this.Pi = new Image();
    this.Pi.src = "./img/shovel_icon.png";
    this.FLAG_ICON = new Image();
    this.FLAG_ICON.src = "./img/flag_icon.png";
    this.CLOCK_ICON = new Image();
    this.CLOCK_ICON.src = "./img/clock_icon.png";
    this.HEART_ICON = new Image();
    this.HEART_ICON.src = "./img/heart_icon.png";
    this.COINS_ICON = new Image();
    this.COINS_ICON.src = "./img/coins.png";
    this.TROPHY_ICON = new Image();
    this.TROPHY_ICON.src = "./img/trophy_icon.png";
    this.ANTI_FLAG_ICON = new Image();
    this.ANTI_FLAG_ICON.src = "./img/anti_flag_icon.png";
    this.DOUBLE_FLAG_ICON = new Image();
    this.DOUBLE_FLAG_ICON.src = "./img/double_flag_icon.png";
    this.ANTI_DOUBLE_FLAG_ICON = new Image();
    this.ANTI_DOUBLE_FLAG_ICON.src = "./img/anti_double_flag_icon.png";
    this.Sf = new Image();
    this.Sf.src =
      "//www.gstatic.com/images/icons/material/system/2x/close_white_24dp.png";
    this.DOUBLE_FLAG_PLANT = new SpriteSheet(
      "double_flag_plant.png",
      10,
      this.context,
    );
    this.ANTI_FLAG_PLANT = new SpriteSheet(
      "anti_flag_plant.png",
      10,
      this.context,
    );
    this.ANTI_DOUBLE_FLAG_PLANT = new SpriteSheet(
      "anti_double_flag_plant.png",
      10,
      this.context,
    );
    this.zg = new SpriteSheet("flag_plant.png", 10, this.context);
    this.Hi = new Image();
    this.Hi.src = "./img/incorrect_flag.png";
    this.itemTextures = {};
    this.itemTextures.coin = new Image();
    this.itemTextures.coin.src = "./img/coin.png";
    this.itemTextures.coins = new Image();
    this.itemTextures.coins.src = "./img/coins.png";
    this.itemTextures.brush = new Image();
    this.itemTextures.brush.src = "./img/brush.png";
    this.NINE_FLOWER = new Image();
    this.NINE_FLOWER.src = "./img/nine_flower.png";
    this.TEN_VINES = new Image();
    this.TEN_VINES.src = "./img/ten_vines.png";
    this.LOGO = new Image();
    this.LOGO.src = "./img/logo.png";
    this.LOSE_IMAGE = new Image();
    this.LOSE_IMAGE.src = "./img/lose_screen.png";
    this.WIN_IMAGE = new Image();
    this.WIN_IMAGE.src = "./img/win_screen.png";
    this.loadAssets(
      [
        this.LOSE_IMAGE,
        this.WIN_IMAGE,
        this.Ll,
        this.Ah,
        this.Pi,
        this.CLOCK_ICON,
        this.TROPHY_ICON,
        this.HEART_ICON,
        this.COINS_ICON,
        this.FLAG_ICON,
        this.ANTI_FLAG_ICON,
        this.DOUBLE_FLAG_ICON,
        this.ANTI_DOUBLE_FLAG_ICON,
        this.Sf,
        this.Hi,
        this.zg.WB,
        this.ANTI_FLAG_PLANT.WB,
        this.DOUBLE_FLAG_PLANT.WB,
        this.ANTI_DOUBLE_FLAG_PLANT.WB,
        this.NINE_FLOWER,
        this.TEN_VINES,
        this.LOGO,
        ...Object.values(this.itemTextures),
      ],
      () => {
        this.loop(Date.now());
      },
    );
    this.tenPosition = new Point(
      Math.floor(this.Aa.width / 2),
      Math.floor(this.Aa.height / 2),
    );
    this.ninePosition = new Point(
      Math.floor(this.Aa.width / 2),
      Math.floor(this.Aa.height / 2),
    );
    this.nine = false;
    this.nineRotationDelta = 0;
    this.nineScale = 0;
    this.nineRotation = 0;
    this.ten = false;
    this.tenTimer = 0;
    this.lastTenClicked = 0;
    this.eleven = false;

    this.bossBattle = this.nine || this.ten || this.eleven;
    this.bossIntro = this.bossBattle;

    this.MODE = "";
    //(this.Yf(), this.Ne());
    this.Ne();
    this.resetState();

    document.getElementById("theme").value = this.currentTheme;
    document.getElementById("theme").onchange = () => {
      this.currentTheme =
        this.THEME_COLORS[+document.getElementById("theme").value];
      localStorage.setItem(
        "savedTheme",
        +document.getElementById("theme").value,
      );
    };
    document.getElementById("difficulty").onchange = () => {
      this.difficulty = +document.getElementById("difficulty").value;
      document.getElementById("width").value = this.od[this.difficulty].width;
      document.getElementById("height").value = this.od[this.difficulty].height;
      document.getElementById("mines").value = this.Bd[this.difficulty];
    };
  }
  resizeWindow() {
    this.Coa().then(() => {
      this.jd = true;
      this.isMobile() && this.Ba !== null && this.showMobileButtons();
      this.APE();
    });
  }
  loadAssets(assets, callback) {
    callback();
  }
  Ne() {
    return this.Coa().then(() => {
      this.Dc
        ? ((this.Dc = false), (this.startTime = Date.now()))
        : this.resetState();
      this.jd = true;
      this.closed = false;

      this.loop(Date.now());
    });
  }
  f1() {
    this.Dc = false;
    this.startTime = Date.now();
  }
  getDevicePixelRatio = function () {
    return window.devicePixelRatio ?? 1;
    var a, b;
    return Math.min(
      2,
      (b = (a = window) == null ? void 0 : a.devicePixelRatio) != null ? b : 1,
    );
  };
  Coa() {
    this.jd = false;
    return new Promise((resolve) => {
      var b = this.getDevicePixelRatio();
      var c = this.Qe[2];

      let mapWidth = this.adventure?.level < 1 ? 18 : this.Aa.width,
        mapHeight = this.adventure?.level < 1 ? 14 : this.Aa.height;

      this.qc = new Rectangle(
        this.canvas.offsetWidth,
        this.canvas.offsetHeight,
      );
      /*if (this.qc.width === 0) {
              a.resolve();
              return;
            }*/
      var d = this.qc.width - 60 * b - 40;
      let e = this.qc.height - 60 * b - 40;
      c = (d * e) / c;
      this.cellSize = Math.min(
        Math.floor(d / mapWidth),
        Math.floor(e / mapHeight),
      );
      this.canvas.width = this.qc.width * b;
      this.canvas.height = this.qc.height * b;
      this.cellSize *= b;
      this.Ca = new Rectangle(
        Math.ceil((this.canvas.width - mapWidth * this.cellSize) / 2),
        Math.ceil((this.canvas.height + 60 * b - mapHeight * this.cellSize) / 2),
      );
      this.buttonRadius = Math.max(25, this.cellSize / 2);

      if (false) {
        this.cutout = new Image();
        this.cutout.onload = () => {
          resolve();
        };
        this.cutout.src = "bitmap/GAH.png";
      } else {
        resolve();
      }
    });
  }
  onKeyPressed(a) {
    if (!this.closed) {
      this.keysPressed[a.keyCode] = true;
      switch (a.keyCode) {
        case 77:
          this.ll();
          break;
        case 32:
        case 13:
          this.Ij && this.Xg();
          break;
        case 82:
          this.Xg();
          break;
        case 17:
          this.Sa = true;
          break;
        default:
          return;
      }
      a.preventDefault();
    }
  }
  B5a() {
    if (this.Yl) {
      this.Yl = false;
      return;
      var a = this.Ya("IoE5Ec").el();
      _.Ln(a, 0);
      (0, this.SET_TIMEOUT)(() => {
        _.tn(a, "visibility", "hidden");
        a.style.height = "0px";
      }, 200);
    }
  }
  _onTouchClick(a) {
    this.closed ||
      (this.B5a(),
      a.target === this.canvas && a.preventDefault(),
      Array.from(a.touches).forEach((touch) => {
        this.onClick(touch.clientX, touch.clientY)
      }));
  }
  _onMouseClick(a) {
    this.closed ||
      (this.B5a(),
      a.preventDefault(),
      a.button === 0
        ? (this.leftClicking = true)
        : a.button === 2
          ? (this.rightClicking = true)
          : a.button === 1 && (this.readyToChord = true),
      this.onClick(a.offsetX, a.offsetY));
  }
  cellCoordinateToPixelCoordinate(b) {
    var c = new Point();
    c.x = b.x * this.cellSize;
    c.y = b.y * this.cellSize;
    return c;
  }
  showFinishPopup(willShow) {
    willShow && !this.showingFinishPopup
      ? this.didWin
        ? this.SOUNDS.winner_music.play(0, true)
        : this.SOUNDS.lose_music.play(0, true)
      : !willShow &&
        (this.SOUNDS.winner_music.pause(), this.SOUNDS.lose_music.pause());
    this.showingFinishPopup = willShow;
    if (willShow && this.didWin && this.adventure) {
      this.adventure.coins = this.coins;
      this.adventure.powerups = this.powerups;
      this.adventure.lives = this.lives;
      !this.adventure.endless
        ? this.adventure.lastLevel++
        : this.adventure.level++;
    }
  }
  checkButtons(clientX, clientY) {
    let ratio = this.getDevicePixelRatio();
    if (this.TRY_AGAIN_BUTTON_POS && this.showingFinishPopup) {
      let x = this.TRY_AGAIN_BUTTON_POS.x;
      let y = this.TRY_AGAIN_BUTTON_POS.y;
      if (clientX > x && clientX < x + 300) {
        if (clientY > y && clientY < y + 64) {
          this.Xg();
        }
      }
    }
    if (this.MENU_BUTTON_POS) {
      let x = this.MENU_BUTTON_POS.x;
      let y = this.MENU_BUTTON_POS.y;
      if (clientX > x && clientX < x + 56) {
        if (clientY > y && clientY < y + 30) {
          this.toMenu();
        }
      }
    }
  }
  showMobileButtons () {
    var b = this.Ba,
      c = new Point(
        b.x * this.cellSize + this.cellSize / 2,
        b.y * this.cellSize + this.cellSize / 2,
      ),
      d = this.buttonRadius + Math.max(25, this.cellSize * 0.75),
      e = Math.sqrt(2 * Math.pow(d, 2)),
      f = b.x === 0,
      g = b.y === 0,
      h = this.oa[b.x][b.y].cellDug,
      k = this.oa[b.x][b.y].flagCount,
      l = this.getRealCellNeighbors(b),
      surroundingFlags = 0,
      q = 8 - l.length;
    for (let r = 0; r < l.length; r++) {
      let t = l[r];
      (this.oa[t.x][t.y].flagCount || (this.isTileMine(t) && this.isCellDug(t))) &&
        surroundingFlags++;
      this.oa[t.x][t.y].cellDug && q++;
    }
    b =
      surroundingFlags === this.oa[this.Ba.x][b.y].mineCount &&
      surroundingFlags + q !== 8;
    (!h && !k) || (h && b)
      ? ((k = g ? Math.PI / 2 : (3 * Math.PI) / 2),
        (this.La = new Point(
          this.Ca.width + c.x + Math.cos(k) * d,
          this.Ca.height + c.y + Math.sin(k) * d,
        )))
      : (this.La = null);
    !h && this.startedGame
      ? ((h = f ? 0 : Math.PI),
        (this.Ma = new Point(
          this.Ca.width + c.x + Math.cos(h) * d,
          this.Ca.height + c.y + Math.sin(h) * d,
        )))
      : (this.Ma = null);
    this.La !== null || this.Ma !== null
      ? ((d = (5 * Math.PI) / 4),
        f && g
          ? (d = Math.PI / 4)
          : f
            ? (d = (7 * Math.PI) / 4)
            : g && (d = (3 * Math.PI) / 4),
        (this.Ha = new Point(
          this.Ca.width + c.x + Math.cos(d) * e,
          this.Ca.height + c.y + Math.sin(d) * e,
        )))
      : (this.Ha = null);
  }
  HPE = function (b, c, d) {
    var e = this.buttonRadius;
    d === this.Ha && (e = this.buttonRadius * 0.75);
    var a = this.getDevicePixelRatio();
    return (
      d !== null && Math.abs(d.x - b * a) <= e && Math.abs(d.y - c * a) <= e
    );
  };
  onClick(clientX, clientY) {
    this.checkButtons(clientX, clientY);
    var digging = this.leftClicking && !this.Sa,
      flagging = this.rightClicking || (this.leftClicking && this.Sa),
      chording = this.readyToChord;
    if (this.IS_TITLE_SCREEN) {
      var g = this.getCellFromPixelPosition(clientX, clientY),
        role = this.oa[g.x][g.y].role;
        if (role) {
          this.TITLE_SCREEN_PAGE = role;
          this.digUpTitleScreenPage();
        } else if (this.oa[g.x][g.y].mineCount > 0) {
          this.playNumberSound({
            cellsDug: this.oa[g.x][g.y].mineCount,
            totalValue: this.oa[g.x][g.y].value,
          });
          this.difficulty = this.oa[g.x][g.y].value;
        }
    } else if (this.adventure?.level < 1) {
      var g = this.getCellFromPixelPosition(clientX, clientY);
      if (g !== null && this.oa[g.x][g.y]._isClickable) {
        //this.adventure.lastLevel++;
        this.adventure.level = this.adventure.lastLevel;
        this.setAdventureLevel();
        this.reset();
      }
    } else if (this.Ij)
      this.Va === 0 && (digging || this.isMobile())
        ? this.showFinishPopup(true)
        : this.Va > 0 && (this.Va = Math.max(0, this.Va - 1e3));
    else {
      var g = this.getCellFromPixelPosition(clientX, clientY),
        clickingTen = this.isClickingTen(
          this.getFloatCellFromPixelPosition(clientX, clientY),
        );
      chording = chording || (digging && this.isCellDug(g) && this.startedGame);
      if (g !== null) {
        this.isMobile()
          ? ((digging = false),
            this.Ba &&
              (this.HPE(clientX, clientY, this.La)
                ? (this.isNumberCellOpen(this.Ba)
                    ? this.chordCells(this.Ba)
                    : this.userDigCells(this.Ba),
                  (digging = true))
                : this.HPE(clientX, clientY, this.Ma)
                  ? (this.placeFlag(this.Ba), (digging = true))
                  : this.HPE(clientX, clientY, this.Ha) &&
                    (digging = true)),
            digging ||
            !(this.bossIntro
              ? g.x === this.ninePosition.x && g.y === this.ninePosition.y
              : true)
              ? this.clearMobileSelectedTile()
              : clickingTen
                ? ((this.tenTimer = 0), this.moveTen(g))
                : !this.startedGame && this.isCellInGrid(g)
                  ? clickingTen
                    ? ((this.tenTimer = 0), this.moveTen(g))
                    : this.userDigCells(g)
                  : !this.isCellInGrid(g) ||
                      (this.isCellDug(g) &&
                        this.oa[g.x][g.y].mineCount === 0 &&
                        !this.oa[g.x][g.y].powerup)
                    ? this.clearMobileSelectedTile()
                    : this.Ba !== null && this.Ba.x === g.x && this.Ba.y === g.y
                      ? (this.Qc < 350 &&
                          (this.isNumberCellOpen(this.Ba)
                            ? this.chordCells(this.Ba)
                            : this.userDigCells(this.Ba)),
                        this.clearMobileSelectedTile())
                      : this.oa[g.x][g.y].powerup
                        ? this.userDigCells(g)
                        : ((this.Ba = g),
                          this.showMobileButtons(),
                          this.La === null &&
                            this.Ma === null &&
                            this.Ha === null &&
                            this.clearMobileSelectedTile()))
          : (this.bossIntro
              ? g.x === this.ninePosition.x && g.y === this.ninePosition.y
              : true) &&
            ((chording || (digging && flagging)) && !this.powerup
              ? clickingTen
                ? ((this.tenTimer = 0), this.moveTen(g))
                : this.chordCells(g)
              : flagging
                ? this.placeFlag(g)
                : digging &&
                  (clickingTen
                    ? ((this.tenTimer = 0), this.moveTen(g))
                    : this.userDigCells(g)));
        this.checkIfWonGame();

        this.Qc = 0;
        this.Lc = true;
      }
    }
  }
  checkIfWonGame() {
    if (this.countOpenCells() <= this.totalMineCount && !this.Ij) {
      this.lastTenClicked = this.Mb;
      this.tenTimer = 0;
      this.didWin = true;
      this.endGame();
      if (
        this.highScores[this.difficulty] < 0 ||
        this.Mb < this.highScores[this.difficulty]
      )
        this.highScores[this.difficulty] = this.Mb;
      this.Ea.push(
        (0, this.SET_TIMEOUT)(() => {
          this.NPE();
        }, 800),
      );
    }
  }
  NPE = function () {
    this.Wb = 0;
    this.UPE();
    this.Ea.push(
      (0, this.SET_TIMEOUT)(() => {
        for (let c = 0; c < this.Aa.width; c++)
          for (let d = 0; d < this.Aa.height; d++)
            if (
              this.isTileMine(new Point(c, d)) &&
              !this.isCellDug(new Point(c, d))
            ) {
              let e = 2 + Math.floor(Math.random() * 3),
                f = [],
                g = 0,
                h = this.cellCoordinateToPixelCoordinate(new Point(c, d));
              for (; f.length < e && g < 15; ) {
                g++;
                let k = this.cellSize / 8;
                var b = this.cellSize / 8;
                b = new Point(
                  h.x + b + Math.random() * (this.cellSize - 2 * b),
                  h.y + b + Math.random() * (this.cellSize - 2 * b),
                );
                let l = true;
                for (let n = 0; n < f.length; n++) {
                  let q = f[n];
                  Math.sqrt(
                    Math.pow(b.x - q.pos.x, 2) + Math.pow(b.y - q.pos.y, 2),
                  ) <
                    k * 3.5 && (l = false);
                }
                l &&
                  f.push({
                    pos: b,
                    angle: (Math.random() * Math.PI) / 2,
                    J8d: Math.random() < 0.5,
                    type: Math.floor(Math.random() * 4),
                    color: this.darkenColor(
                      this.MINE_COLORS[
                        Math.floor(Math.random() * this.MINE_COLORS.length)
                      ],
                      Math.random() * 0.1,
                    ),
                    size: Math.random() * -3,
                    radius: (1 + Math.random() * 0.75) * k,
                  });
              }
              this.Ua.push.apply(this.Ua, f);
            }
      }, 1200),
    );
    this.Ea.push(
      (0, this.SET_TIMEOUT)(() => {
        this.showFinishPopup(true);
      }, 5500),
    );
  };
  UPE = function () {
    for (let b = 0; b < this.Aa.width; b++)
      for (let c = 0; c < this.Aa.height; c++)
        this.oa[b][c].flagCount &&
          this.Ea.push(
            (0, this.SET_TIMEOUT)(
              () => {
                this.throwAwayFlag(new Point(b, c), this.oa[b][c].flagCount);
                this.oa[b][c].flagCount = 0;
              },
              (c + 0.5) * 165,
            ),
          );
  };
  nextFlagCount(count) {
    if (count === 1) {
      return this.doubleMines ? 2 : this.antiMines ? -1 : 0;
    }
    if (count === 2) {
      return this.antiMines ? -1 : 0;
    }
    if (count === -1) {
      return this.doubleMines ? -2 : 0;
    }
    if (count === -2) {
      return 0;
    }
    return this.antiMines === 1
      ? this.doubleMines === 1
        ? -2
        : -1
      : this.doubleMines === 1
        ? 2
        : 1;
  }
  placeFlag = function (b) {
    let pastFlagCount = this.oa[b.x][b.y].flagCount;
    this.isCellInGrid(b) &&
      !this.isCellDug(b) &&
      ((this.oa[b.x][b.y].flagCount = this.nextFlagCount(
        this.oa[b.x][b.y].flagCount,
      )),
      this.oa[b.x][b.y].flagCount
        ? ((this.oa[b.x][b.y].uNb = 0),
          this.oa[b.x][b.y].flagCount === 1
            ? this.flagCount++
            : (this.throwAwayFlag(b, pastFlagCount),
              this.playSound("UNPLANT_FLAG")))
        : ((this.oa[b.x][b.y].uNb = -1),
          this.flagCount--,
          this.throwAwayFlag(b, pastFlagCount)),
      this.playSound("PLANT_FLAG"));
  };
  throwAwayFlag = function (b, pastCount) {
    b = {
      pos: this.cellCoordinateToPixelCoordinate(b),
      Fe: new Point(Math.random() * 2 * 10 - 10, Math.random() * -30),
      angle: 0,
      V_: Math.random() * 2 * 20 - 20,
      color: "",
      size: this.Ij && !this.didWin ? 3 : 1.5 + Math.random() * 0.5,
      midpoint: 0,
      texture:
        pastCount === 2
          ? this.DOUBLE_FLAG_ICON
          : pastCount === -1
            ? this.ANTI_FLAG_ICON
            : pastCount === -2
              ? this.ANTI_DOUBLE_FLAG_ICON
              : this.FLAG_ICON,
    };
    b.Fe.y > -15 && (b.Fe.y = -15);
    Math.abs(b.Fe.x) < 5 && (b.Fe.x = 5 * (b.Fe.x > 0 ? 1 : -1));
    this.ob.push(b);
  };
  getDisplayValue(a, forceShow) {
    if (this.IS_TITLE_SCREEN || (this.adventure?.level < 1 && !forceShow)) {
      return "\u2013\u2013\u2013";
    }
    if (a < 0) {
      return a < -99 ? -99 : `-${this.getDisplayValue(-a)}`;
    }
    a = Math.floor(a);
    var b = (a < 100 ? "0" : "") + (a < 10 ? "0" : "") + a;
    a > 999 && (b = "999");
    return b;
  }
  moveTen(exclude) {
    let pos = new Point(
      Math.random() * (this.Aa.width - 1),
      Math.random() * (this.Aa.height - 1),
    );
    this.tenPosition = pos;
    this.playSound("RESET_TEN");
  }
  Xg() {
    if (
      this.didWin &&
      this.adventure &&
      !this.adventure.endless &&
      this.adventure.level > 0
    ) {
      //this.adventure.lastLevel = this.adventure.level - 1;
      if (this.adventure?.level === 9) {
        this.adventure = null;
        return this.toMenu("endAdventure1");
      }
      this.adventure.level = 0;
    }
    if (this.adventure && !this.adventure.endless && this.adventure.level > 0) {
      this.adventure = null;
      return this.toMenu("endAdventure2");
    }
    return this.reset();
  }
  keepBoardInBounds() {
    if (this.cameraPan.y > 0) {
      this.cameraPan.y = 0;
    }
    let maxY =
      this.cellSize * this.Aa.height * this.cameraZoom -
      this.cellSize * this.Aa.height;
    this.cameraPan.y = Math.max(this.cameraPan.y, -maxY);
    let maxX =
      this.cellSize * this.Aa.width * this.cameraZoom -
      this.cellSize * this.Aa.width;
    this.cameraPan.x = Math.max(this.cameraPan.x, -maxX);
    if (this.cameraPan.x > 0) {
      this.cameraPan.x = 0;
    }
  }
  loop(a) {
    let firstParam = a;
    if (this.jd && !this.closed) {
      if (!this.adventure || this.adventure.endless) {
        if (this.keysPressed[87]) {
          this.cameraPan.y += 5;
        }
        if (this.keysPressed[83]) {
          this.cameraPan.y -= 5;
        }
        if (this.keysPressed[65]) {
          this.cameraPan.x += 5;
        }
        if (this.keysPressed[68]) {
          this.cameraPan.x -= 5;
        }
        this.keepBoardInBounds();
      } else if (this.adventure && this.adventure?.level < 1) {
        this.cameraPan.x = Math.max(
          this.cameraPan.x - 2,
          Math.max((game.adventure.lastLevel === 9 ? 13 : this.adventure.lastLevel) - 2, 0) * this.cellSize * -6,
        );
      }
      if (this.pixelPosition) {
        this.Ab = this.getCellFromPixelPosition(
          this.pixelPosition.x,
          this.pixelPosition.y,
        );
      }
      var b = a - this.Ao;
      let centerCell = this.oa[this.ninePosition.x][this.ninePosition.y];
      this.Ao = a;
      this.Qc += b;
      this.startedGame
        ? this.Ij || (this.Mb = this.Ce + (a - this.startTime))
        : (this.startTime = a);
      if (this.ten && !this.Ij && this.startedGame && !this.didWin) {
        this.tenTimer +=
          ((this.Aa.width * this.Aa.height) / this.countOpenCells()) * 10;
      }
      if (this.ten && this.tenTimer > 10000 && !this.Ij && this.startedGame) {
        this.lives = 0;
        let x = this.oa.findIndex((col) => col.some((cell) => cell.isMine));
        if (x > -1) {
          let y = this.oa[x].findIndex((cell) => cell.isMine);
          this.openCell(new Point(x, y), true);
        }
        this.endGame();
      }
      this.SOUNDS.NINE_INTRO.volume = this.muted ? 0 : 1;
      this.SOUNDS.NINE_LOOP.volume = this.muted ? 0 : 1;
      this.SOUNDS.TEN_INTRO.volume = this.muted ? 0 : 1;
      this.SOUNDS.TEN_LOOP.volume = this.muted ? 0 : 1;
      this.SOUNDS.TEN_GROW.volume = Math.min(
        Math.max((this.tenTimer - 5000) / 5000, 0),
        1,
      );
      if (this.nine && this.Mb > this.maxTime && !centerCell.isMine) {
        this.endGame();
      }
      a = b * 0.01;
      if (this.Ij) {
        if (this.nineRotationDelta > 0) {
          this.nineRotationDelta -= 1 * a;
        } else {
          this.nineRotationDelta = 0;
        }
      } else if (this.nine && this.startedGame) {
        this.nineRotationDelta += 0.009 * a;
      }
      this.nineRotation += this.nineRotationDelta;
      if (this.nine && !this.bossIntro) {
        this.nineScale = Math.min(this.nineScale + 0.1 * a, 1)
      }
      this.specialFx &&
        this.glowParticles.length < 60 &&
        this.glowParticles.push({
          pos: {
            x: Math.random() * this.Aa.width * this.cellSize,
            y: this.Aa.height * this.cellSize,
          },
          Fe: {
            x: Math.random() * this.cellSize - this.cellSize / 2,
            y: -Math.random() * this.cellSize * 4,
          },
          size: Math.random() * this.cellSize,
          opacity: Math.random(),
        });

      for (var c = 0; c < this.Za.length; c++) {
        var d = this.Za[c];
        d.Fe.y < 0
          ? (d.Fe.y += 4 * a)
          : ((d.Fe.x += 1.2 * a * (d.pos.x < d.midpoint ? 1 : -1)),
            (d.Fe.y = Math.abs(d.Fe.x) * 0.5));
        d.pos.x += d.Fe.x * a;
        d.pos.y += d.Fe.y * a;
        d.size = Math.max(0, d.size - a * 0.1);
        d.size <= 0 && (this.Za.splice(c, 1), c--);
      }
      for (var c = 0; c < this.glowParticles.length; c++) {
        var d = this.glowParticles[c];
        d.pos.x += d.Fe.x * a * 0.1;
        d.pos.y += d.Fe.y * a * 0.1;
        d.size = Math.max(0, d.size - a * 0.1);
        (d.size <= 0 || d.pos.y <= 0) && (this.glowParticles.splice(c, 1), c--);
      }
      for (c = 0; c < this.wb.length; c++)
        ((d = this.wb[c]),
          (d.Fe.y += 4 * a),
          (d.pos.x += d.Fe.x * a),
          (d.pos.y += d.Fe.y * a),
          (d.angle += d.V_ * a),
          (d.color = RGBArrayToHex(mixDarken(hexToRGB(d.color), a * 0.01))),
          (d.size = Math.max(0, d.size - a * 0.125)),
          d.size <= 0 && (this.wb.splice(c, 1), c--));
      for (c = 0; c < this.ob.length; c++)
        if (
          ((d = this.ob[c]),
          (d.Fe.y += 4 * a),
          (d.pos.x += d.Fe.x * a),
          (d.pos.y += d.Fe.y * a),
          (d.angle += d.V_ * a),
          (d.size = Math.max(0, d.size - a * 0.125)),
          d.size <= 0 || d.pos.y > this.canvas.height * 1.1)
        )
          (this.ob.splice(c, 1), c--);
      a = b * 0.075;
      for (c = 0; c < this.Aa.width; c++)
        for (d = 0; d < this.Aa.height; d++)
          this.oa[c][d].flagCount && (this.oa[c][d].uNb += a);
      a = b * 0.001;
      this.didWin && this.Wb >= 0 && (this.Wb += a);
      for (c = 0; c < this.Ua.length; c++)
        this.Ua[c].size = Math.min(1, this.Ua[c].size + a);
      this.Va > 0 && (this.Va = Math.max(0, this.Va - b));
      this.Bb > 0 && (this.Bb = Math.max(0, this.Bb - b));
      this.Yb > 0 && (this.Yb = Math.max(0, this.Yb - b));
      if (this.showingFinishPopup) {
        this.popupTimer = Math.min(500, this.popupTimer + b * 2);
      } else {
        this.popupTimer = Math.max(0, this.popupTimer - b * 2);
      }
      this.isMobile() &&
        this.Lc &&
        this.Ba &&
        this.Qc > 700 &&
        ((this.Lc = false), this.placeFlag(this.Ba), this.clearMobileSelectedTile());
      this.APE();
      //setHtmlDisplays(this);
      window.setTimeout(() => this.loop(Date.now()), 1000 / 60);
    }
  }
  endGame() {
    this.didWin
      ? this.Ea.push(
          (0, this.SET_TIMEOUT)(() => {
            this.playSound("win_water_harp");
            this.Yb = 800;
          }, 10),
        )
      : (this.Bb = 1e3);
    this.Ij = true;
    this.Va = 2e3;
    this.SOUNDS.TEN_INTRO.pause();
    this.SOUNDS.TEN_LOOP.pause();
    this.SOUNDS.NINE_INTRO.pause();
    this.SOUNDS.NINE_LOOP.pause();
    this.SOUNDS.TEN_GROW.pause();
    //setPopupBackground(this);
  }
  clearMobileSelectedTile() {
    this.La = null;
    this.Ma = null;
    this.Ha = null;
    this.Ba = null;
  }
  getCellFromPixelPosition(x, y) {
    var d = this.getDevicePixelRatio(), // device to pixel ratio
      e = new Point(0, 0); // coordinate
    x -= this.cameraPan.x / d;
    y -= this.cameraPan.y / d;
    e.x = Math.floor((x * d - this.Ca.width) / this.cellSize / this.cameraZoom);
    e.y = Math.floor(
      (y * d - this.Ca.height) / this.cellSize / this.cameraZoom,
    );

    return e;
  }
  getFloatCellFromPixelPosition = function (x, y) {
    var d = this.getDevicePixelRatio(), // device to pixel ratio
      e = new Point(0, 0); // coordinate
    x -= this.cameraPan.x / d;
    y -= this.cameraPan.y / d;
    e.x = (x * d - this.Ca.width) / this.cellSize / this.cameraZoom;
    e.y = (y * d - this.Ca.height) / this.cellSize / this.cameraZoom;
    return e;
  };
  getTenRadius() {
    if (!this.ten || !this.startedGame || this.bossIntro) {
      return 0;
    }
    let ratio = this.tenTimer / 10000;
    return (
      ratio * this.cellSize * Math.min(this.Aa.width, this.Aa.height) * 0.5
    );
  }
  isClickingTen(b) {
    if (!this.ten || !this.startedGame || this.bossIntro) {
      return false;
    }
    let r = Math.max(this.getTenRadius(), this.cellSize / 2),
      cx = (this.tenPosition.x + 0.5) * this.cellSize,
      cy = (this.tenPosition.y + 0.5) * this.cellSize;
    return (
      (b.x * this.cellSize - cx) ** 2 + (b.y * this.cellSize - cy) ** 2 <= r * r
    );
  }
  isCellInGrid(b) {
    return (
      b.x >= 0 &&
      b.x < this.Aa.width &&
      b.y >= 0 &&
      b.y < this.Aa.height &&
      this.oa[b.x][b.y].enabled
    );
  }
  countOpenCells() {
    var openCells = 0;
    for (let c = 0; c < this.Aa.width; c++)
      for (let d = 0; d < this.Aa.height; d++) {
        let isPartOfNine =
            this.isTileNine(new Point(c, d)) ||
            this.isTileAdjacentNine(new Point(c, d)),
          isMine = this.oa[c][d].isMine,
          cellDug = this.oa[c][d].cellDug;
        if (isPartOfNine ? isMine : !cellDug || isMine) {
          openCells++;
        }
      }
    return openCells;
  }
  removeFlags() {
    for (let b = 0; b < this.Aa.width; b++)
      for (let c = 0; c < this.Aa.height; c++)
        this.oa[b][c].flagCount &&
          this.throwAwayFlag(new Point(b, c), this.oa[b][c].flagCount);
    this.flagCount = 0;
  }
  playSound(name) {
    this.SOUNDS[name].pause();
    this.SOUNDS[name].currentTime = 0;
    this.SOUNDS[name].play();
  }
  playNumberSound(a) {
    if (!a.cellsDug) {
      return;
    }
    if (a.cellsDug >= 9) {
      this.playSound("DIG_REVEAL_BIG");
      return;
    } else {
      switch (a.mineCount) {
        case 9:
          this.playSound("DIG_REVEAL_NINE");
          return;
        case 10:
          this.playSound("DIG_REVEAL_TEN");
          return;
        case 10:
          this.playSound("DIG_REVEAL_ELEVEN");
          return;
      }
      if (a.totalValue === 0) {
        this.playSound("DIG_REVEAL_ZERO");
      }
      if (a.totalValue < 0) {
        switch (((Math.abs(a.totalValue) - 1) % 8) + 1) {
          case 1:
            this.playSound("DIG_REVEAL_ONE");
            break;
          case 2:
            this.playSound("DIG_REVEAL_NEG_TWO");
            break;
          case 3:
            this.playSound("DIG_REVEAL_NEG_THREE");
            break;
          case 4:
            this.playSound("DIG_REVEAL_NEG_FOUR");
            break;
          case 5:
            this.playSound("DIG_REVEAL_NEG_FIVE");
            break;
          case 6:
            this.playSound("DIG_REVEAL_NEG_SIX");
            break;
          case 7:
            this.playSound("DIG_REVEAL_NEG_SEVEN");
            break;
          case 8:
            this.playSound("DIG_REVEAL_NEG_EIGHT");
            break;
        }
      } else {
        switch (((a.totalValue - 1) % 8) + 1) {
          case 1:
            this.playSound("DIG_REVEAL_ONE");
            break;
          case 2:
            this.playSound("DIG_REVEAL_TWO");
            break;
          case 3:
            this.playSound("DIG_REVEAL_THREE");
            break;
          case 4:
            this.playSound("DIG_REVEAL_FOUR");
            break;
          case 5:
            this.playSound("DIG_REVEAL_FIVE");
            break;
          case 6:
            this.playSound("DIG_REVEAL_SIX");
            break;
          case 7:
            this.playSound("DIG_REVEAL_SEVEN");
            break;
          case 8:
            this.playSound("DIG_REVEAL_EIGHT");
            break;
        }
      }
    }
  }
  playMineSound() {
    let cQE = [0, 1, 2, 3, 4, 2]; // ???
    this.playSound(`MINE_${(cQE[this.Zc] % 5) + 1}`);
    this.Zc++;
    this.Zc >= cQE.length && (this.Zc = 0);
  }
  isNumberCellOpen = function (b) {
    return this.isCellDug(b) && this.oa[b.x][b.y].mineCount !== 0;
  };
  isTileMine(b) {
    return (
      (this.oa[b.x][b.y].isMine || this.isTileAdjacentNine(b)) &&
      !this.isTileNine(b)
    );
  }
  chordCells(b) {
    if (this.oa[b.x][b.y].powerup) {
      this.collectPowerup(b);
      return;
    }
    if (
      this.isCellInGrid(b) &&
      this.oa[b.x][b.y].cellDug &&
      !this.isTileAdjacentNine(b) &&
      !this.isTileNine(b)
    ) {
      var c = this.getRealCellNeighbors(b),
        d = 0;
      for (var e = 0; e < c.length; e++) {
        var f = c[e],
          isAdjacentNine = this.isTileAdjacentNine(f),
          isOpenMine = this.isCellDug(f) && this.isTileMine(f);
        (!this.isCellDug(f) || isOpenMine) &&
          (d += isOpenMine
            ? isAdjacentNine
              ? 1
              : this.oa[f.x][f.y].mineValue
            : this.oa[f.x][f.y].flagCount);
      }
      e = false;
      f = {
        cellsDug: 0,
        mineCount: 0,
        totalValue: 0,
      };
      if (d === this.oa[b.x][b.y].value)
        for (b = 0; b < c.length; b++) {
          d = c[b];
          let g = this.openCell(d);
          f.cellsDug += g.cellsDug;
          f.mineCount = Math.max(f.mineCount, g.mineCount);
          f.totalValue = Math.max(f.totalValue, g.totalValue);
          if (this.lives <= 0) {
            this.oa[d.x][d.y].isMine &&
              !this.oa[d.x][d.y].flagCount &&
              (e = true);
          }
        }
      e ? this.endGame() : this.playNumberSound(f);
    }
  }
  playBossIntro = function (number) {
    let centerX = Math.floor(this.Aa.width / 2),
      centerY = Math.floor(this.Aa.height / 2),
      cellCoordinate = new Point(centerX, centerY);

    if (number == 9) {
      this.SOUNDS.NINE_INTRO.currentTime = 0;
      this.SOUNDS.NINE_INTRO.play();
      let neighbors = this.getRealCellNeighbors(cellCoordinate);
      this.ninePosition = new Point(centerX, centerY);
      neighbors.forEach((c) => {
        this.oa[c.x][c.y].isMine = true;
        this.oa[c.x][c.y].mineValue = 1;
        this.oa[c.x][c.y].isBossTile = true;
        this.Ea.push(
          (0, this.SET_TIMEOUT)(
            () => this.openCell(c),
            Math.random() * 4000 + 2000,
          ),
        );
      });
      this.Ea.push(
        (0, this.SET_TIMEOUT)(() => {
          this.oa[this.ninePosition.x][this.ninePosition.y].cellDug = true;
          this.oa[this.ninePosition.x][this.ninePosition.y].isMine = true;
          this.oa[this.ninePosition.x][this.ninePosition.y].FLb = true;
          this.oa[this.ninePosition.x][this.ninePosition.y].mgd = Date.now();
          this.chipAwayCell(this.ninePosition, true);
          this.$PE(this.ninePosition);
          this.playMineSound();
        }, 7000),
      );
      this.Ea.push(
        (0, this.SET_TIMEOUT)(() => {
          this.bossIntro = false;
          this.maxTime = 199000;
        }, 8000),
      );
    } else if (number == 10) {
      this.SOUNDS.TEN_INTRO.currentTime = 0;
      this.SOUNDS.TEN_INTRO.play();
      this.tenPosition = new Point(
        Math.floor(this.Aa.width / 2),
        Math.floor(this.Aa.height / 2),
      );
      this.bossIntro = false;
    }
  };
  startNineMovement = function () {
    this.Ea.push(
      (0, this.SET_TIMEOUT)(
        () => {
          if (!this.startedGame || this.Ij) {
            return;
          }
          let direction = Math.random() > 0.5 ? 1 : -1,
            dx = Math.random() > 0.5 ? 1 : -1,
            dy = Math.random() > 0.5 ? 1 : -1;
          if (this.ninePosition.x == 1) {
            dx = 1;
          }
          if (this.ninePosition.y == 1) {
            dy = 1;
          }
          if (this.ninePosition.x == this.Aa.width - 2) {
            dx = -1;
          }
          if (this.ninePosition.y == this.Aa.height - 2) {
            dy = -1;
          }
          this.ninePosition.x += direction > 0 ? dx : 0;
          this.ninePosition.y += direction < 0 ? dy : 0;
          for (let b = 0; b < this.Aa.width; b++)
            for (let c = 0; c < this.Aa.height; c++) {
              if (!this.oa[b][c].isBossTile) {
                this.oa[b][c].mineCount = this.calculateMineCount(
                  new Point(b, c),
                  false,
                );

                this.oa[b][c].value = this.calculateMineCount(
                  new Point(b, c),
                  false,
                  true,
                );
              }
            }
          if (dx != 0) {
            this.chipAwayCell(
              new Point(this.ninePosition.x + dx, this.ninePosition.y - 1),
              false,
              true,
            );
            this.chipAwayCell(
              new Point(this.ninePosition.x + dx, this.ninePosition.y),
              false,
              true,
            );
            this.chipAwayCell(
              new Point(this.ninePosition.x + dx, this.ninePosition.y + 1),
              false,
              true,
            );
          } else {
            this.chipAwayCell(
              new Point(this.ninePosition.x + 1, this.ninePosition.y + dy),
              false,
              true,
            );
            this.chipAwayCell(
              new Point(this.ninePosition.x, this.ninePosition.y + dy),
              false,
              true,
            );
            this.chipAwayCell(
              new Point(this.ninePosition.x - 1, this.ninePosition.y + dy),
              false,
              true,
            );
          }
          this.playSound("DIG_REVEAL_ZERO");
          this.startNineMovement();
        },
        Math.random() * 2000 + 300,
      ),
    );
  };
  collectPowerup(b) {
    let powerup = this.oa[b.x][b.y].powerup;
    this.oa[b.x][b.y].powerup = null;
    if (powerup !== "coin" && powerup !== "coins") {
      this.powerups.push(powerup);
    } else {
      this.coins += powerup === "coin" ? 10 : 40;
    }
    this.playSound("UNPLANT_FLAG");
    b = {
      pos: this.cellCoordinateToPixelCoordinate(b),
      Fe: new Point(Math.random() * 2 * 10 - 10, Math.random() * -30),
      angle: 0,
      V_: Math.random() * 2 * 20 - 20,
      color: "",
      size: this.Ij && !this.didWin ? 3 : 1.5 + Math.random() * 0.5,
      midpoint: 0,
      texture: this.itemTextures[powerup],
    };
    b.Fe.y > -15 && (b.Fe.y = -15);
    Math.abs(b.Fe.x) < 5 && (b.Fe.x = 5 * (b.Fe.x > 0 ? 1 : -1));
    this.ob.push(b);
  }
  userDigCells(b) {
    if (this.isCellInGrid(b) && !this.oa[b.x][b.y].flagCount)
      if (this.bossIntro) {
        this.oa[b.x][b.y].mineCount = this.nine ? 9 : 10;
        this.oa[b.x][b.y].value = this.nine ? 9 : 10;
        if (!this.oa[b.x][b.y].cellDug) {
          var c = this.openCell(b);
          this.oa[b.x][b.y].isBossTile = true;
          this.oa[b.x][b.y].isMine || this.playNumberSound(c);

          this.playBossIntro(this.nine ? 9 : 10);
        }
      } else if (this.startedGame) {
        if (!this.oa[b.x][b.y].cellDug) {
          var uncoveringMineWithBrush =
            this.oa[b.x][b.y].isMine && this.powerup === "brush";
          var c = uncoveringMineWithBrush
            ? this.placeFlag(b)
            : this.openCell(b);
          this.oa[b.x][b.y].isMine || this.playNumberSound(c);
          this.powerup = null;
          this.lives <= 0 &&
            !uncoveringMineWithBrush &&
            !this.oa[b.x][b.y].flagCount &&
            this.oa[b.x][b.y].isMine &&
            this.endGame();
        } else if (this.oa[b.x][b.y].powerup) {
          this.collectPowerup(b);
        }
      } else {
        if (this.isCellDug(b)) {
          return;
        }
        var c = false;
        let d = new Date(),
          e;
        this.removeFlags();
        do
          (this.placeMines(b),
            (c = this.nPE(this.Vt, b, this.oa, this.totalMineCount)),
            (e = new Date()));
        while (!c && e.valueOf() - d.valueOf() < 200);
        this.SOUNDS.NINE_LOOP.currentTime = 0;
        this.SOUNDS.TEN_LOOP.currentTime = 0;
        this.SOUNDS.TEN_INTRO.pause();
        this.SOUNDS.NINE_INTRO.pause();
        if (this.ten) {
          this.SOUNDS.TEN_LOOP.play();
        } else if (this.nine) {
          this.SOUNDS.NINE_LOOP.play();
        }
        if (this.ten) {
          this.SOUNDS.TEN_GROW.play();
        }
        this.Ea.push(
          (0, this.SET_TIMEOUT)(() => {
            this.playNumberSound(this.openCell(b));
            this.Bb = 1e3;
          }, 0),
        );
        this.nine && this.startNineMovement(this);
      }
  }
  getRealCellNeighbors = function (b) {
    var c = [];
    for (let d = b.x - 1; d <= b.x + 1; d++)
      for (let e = b.y - 1; e <= b.y + 1; e++) {
        let f = new Point(d, e);
        !f.equals(b) && this.isCellInGrid(f) && c.push(f);
      }
    return c;
  };
  calculateMineCount = function (b, c, isValue) {
    var d = 0;
    b = this.getRealCellNeighbors(b);
    for (let e = 0; e < b.length; e++) {
      let f = b[e];
      d += isValue
        ? this.isTileAdjacentNine(f)
          ? 1
          : +this.oa[f.x][f.y].mineValue
        : this.oa[f.x][f.y].isMine || this.isTileAdjacentNine(f)
          ? 1
          : 0;
    }
    c && (d += 8 - b.length);
    return d;
  };
  fillZeroCells(a, b) {
    if (
      !a.oa[b[0]][b[1]].cellDug &&
      ((a.oa[b[0]][b[1]].cellDug = true),
      !a.oa[b[0]][b[1]].isMine && a.oa[b[0]][b[1]].mineCount === 0)
    ) {
      b = this.getCellNeighbors(a, b);
      for (let c of b) a.oa[c[0]][c[1]].cellDug || this.fillZeroCells(a, c);
    }
  }
  getCellNeighbors(a, b) {
    var c = [],
      d = b[0];
    b = b[1];
    this.oPE(a, c, d - 1, b);
    this.oPE(a, c, d - 1, b - 1);
    this.oPE(a, c, d - 1, b + 1);
    this.oPE(a, c, d + 1, b);
    this.oPE(a, c, d + 1, b - 1);
    this.oPE(a, c, d + 1, b + 1);
    this.oPE(a, c, d, b - 1);
    this.oPE(a, c, d, b + 1);
    return c;
  }
  countFlag(a, arr) {
    a.oa[arr[0]][arr[1]].flagCount ||
      ((a.oa[arr[0]][arr[1]].flagCount = 1), a.Ca++);
  }
  oPE(a, b, c, d) {
    c >= 0 &&
      c < a.Ba.width &&
      d >= 0 &&
      d < a.Ba.height &&
      a.oa[c][d].enabled &&
      b.push([c, d]);
  }
  placeMines(safeSpot) {
    let b = 0;
    this.createGrid(this.bossBattle);
    for (var c = 0; c < this.totalMineCount; ) {
      let d = new Point(
        Math.floor(Math.random() * this.Aa.width),
        Math.floor(Math.random() * this.Aa.height),
      );
      this.oa[d.x][d.y].isMine ||
        !this.oa[d.x][d.y].enabled ||
        Math.abs(d.x - safeSpot.x) + Math.abs(d.y - safeSpot.y) <= 2 ||
        this.calculateMineCount(d, true) === 8 ||
        this.isBossTile ||
        (() => {
          this.oa[d.x][d.y].isMine = true;
          this.oa[d.x][d.y].mineValue =
            Math.random() < this.doubleMines ? 2 : 1;
          if (Math.random() < this.antiMines) {
            this.oa[d.x][d.y].mineValue *= -1;
          }
          c++;
          if (this.oa[d.x][d.y].mineValue < 0) {
            this.oa[d.x][d.y].color = this.invertColor(this.oa[d.x][d.y].color);
          }
        })();
    }
    for (b = 0; b < this.Aa.width; b++)
      for (c = 0; c < this.Aa.height; c++) {
        this.oa[b][c].mineCount = this.calculateMineCount(
          new Point(b, c),
          false,
        );
        this.oa[b][c].value = this.calculateMineCount(
          new Point(b, c),
          false,
          true,
        );
      }
    for (let i = 0; i < this.totalPowerupCount; i++) {
      let randomX = Math.floor(Math.random() * this.Aa.width),
        randomY = Math.floor(Math.random() * this.Aa.height),
        tile = this.oa[randomX][randomY];
      if (tile.isMine || tile.powerup) {
        continue;
      }
      tile.powerup =
        Math.random() > 0.3 ? this.pickRandom(["coins", "coin"]) : null; //"brush";
    }
    this.startedGame = !this.bossIntro;
  }
  // 50-50 prevention
  nPE(a, b, c, d) {
    if (!a.Da) {
      a.oa = Array(c.length);
      for (var e = 0; e < c.length; e++) {
        a.oa[e] = Array(c[e].length);
        for (var f = 0; f < c[e].length; f++)
          a.oa[e][f] = Object.assign({}, c[e][f]);
      }
      a.Ea = d;
      a.Ca = 0;
      a.Ba = new Rectangle(a.oa.length, a.oa[0].length);
    }
    a.Aa = new Map();
    for (c = 0; c < a.Ba.width; c++)
      for (d = 0; d < a.Ba.height; d++)
        a.oa[c][d].mineCount !== 0 &&
          !a.oa[c][d].isMine &&
          a.Aa.set([c, d], this.getCellNeighbors(a, [c, d]));
    for (this.fillZeroCells(a, [b.x, b.y]); ; ) {
      // `b` is state
      // c is ?????
      b = a;
      c = false;
      for (let [r, t] of b.Aa.entries())
        if (((d = r), (e = t), b.oa[d[0]][d[1]].cellDug)) {
          var g = 0;
          f = 0;
          for (let A of e)
            b.oa[A[0]][A[1]].flagCount ? g++ : b.oa[A[0]][A[1]].cellDug || f++;
          g = b.oa[d[0]][d[1]].mineCount - g;
          for (let A of e)
            b.oa[A[0]][A[1]].cellDug ||
              b.oa[A[0]][A[1]].flagCount ||
              (g === 0
                ? (this.fillZeroCells(b, A), (c = true))
                : g === f && (this.countFlag(b, A), (c = true)));
          g === 0 && b.Aa.delete(d);
        }

      b = c;
      if (!b) {
        a: {
          b = a;
          if (b.Aa.size === 0) {
            b = false;
            break a;
          }
          e = [];
          for (let r of b.Aa.keys()) b.oa[r[0]][r[1]].cellDug && e.push(r);
          // `b` and `c` is state
          c = b;
          f = e;
          d = [];
          for (let r of f) {
            f = c.Aa.get(r);
            for (let t of f)
              if (!c.oa[t[0]][t[1]].cellDug && !c.oa[t[0]][t[1]].flagCount) {
                f = false;
                for (let A of d) A[0] === t[0] && A[1] === t[1] && (f = true);
                f || d.push(t);
              }
          }
          c = d;
          // `d` is state
          d = b;
          f = c;
          g = Array(e.length);
          for (var h = 0; h < e.length; h++) {
            var k = e[h],
              l = Array(f.length + 1);
            for (var n = 0; n < f.length; n++) {
              var q = f[n];
              l[n] =
                Math.abs(k[0] - q[0]) <= 1 && Math.abs(k[1] - q[1]) <= 1
                  ? 1
                  : 0;
            }
            n = d.Da ? this.getCellNeighbors(d, k) : d.Aa.get(k);
            q = 0;
            for (let r of n) d.oa[r[0]][r[1]].flagCount && q++;
            l[f.length] = d.oa[k[0]][k[1]].mineCount - q;
            g[h] = l;
          }
          e = d = g;
          f = e.length;
          g = f > 0 ? e[0].length : 0;
          for (k = h = 0; h < f && k < g; ) {
            l = h;
            n = Math.abs(e[l][k]);
            for (q = h + 1; q < f; q++)
              Math.abs(e[q][k]) > n && ((l = q), (n = Math.abs(e[q][k])));
            if (e[l][k] !== 0) {
              n = e[h];
              e[h] = e[l];
              e[l] = n;
              for (l = h + 1; l < f; l++)
                for (n = e[l][k] / e[h][k], e[l][k] = 0, q = k + 1; q < g; q++)
                  e[l][q] -= e[h][q] * n;
              h += 1;
            }
            k += 1;
          }
          e = false;
          for (let r of d) {
            d = b;
            f = r;
            g = c;
            h = false;
            l = k = 0;
            for (n = 0; n < f.length - 1; n++)
              f[n] > 0 ? (k += f[n]) : f[n] < 0 && (l += f[n]);
            n = f[f.length - 1];
            if (n === k)
              for (k = 0; k < f.length - 1; k++)
                ((l = g[k]),
                  f[k] > 0
                    ? (this.countFlag(d, l), (h = true))
                    : f[k] < 0 && (this.fillZeroCells(d, l), (h = true)));
            else if (n === l)
              for (k = 0; k < f.length - 1; k++)
                ((l = g[k]),
                  f[k] > 0
                    ? (this.fillZeroCells(d, l), (h = true))
                    : f[k] < 0 && (this.countFlag(d, l), (h = true)));
            h && (e = true);
          }
          b = e;
        }
        if (!b) break;
      }
    }
    return a.Ca === a.Ea;
  }
  pickRandom(array) {
    return array[Math.floor(Math.random() * array.length)];
  }
  openCell = function (b, force) {
    if (
      !this.isCellInGrid(b) ||
      (this.isClickingTen(b) && this.lives > 0) ||
      this.isCellDug(b) ||
      (this.oa[b.x][b.y].flagCount && !force)
    )
      return {
        cellsDug: 0,
        mineCount: 0,
        totalValue: 0,
      };
    this.oa[b.x][b.y].flagCount = 0;
    this.oa[b.x][b.y].cellDug = true;
    var c = {
      cellsDug: 1,
      mineCount: this.oa[b.x][b.y].mineCount,
      totalValue: this.oa[b.x][b.y].value,
    };
    this.chipAwayCell(b, this.oa[b.x][b.y].isMine);
    if (this.oa[b.x][b.y].isMine) {
      if (!this.bossIntro) {
        this.lives--;
        this.flagCount++;
      }
      this.oa[b.x][b.y].FLb = true;
      this.oa[b.x][b.y].mgd = Date.now();
      let e = this.YPE(b);
      if (this.lives > 0 || this.bossIntro) {
        this.showingFinishPopup || this.playMineSound();
        this.$PE(b);
        return c;
      }
      if (e != null) {
        if (
          (this.Ea.push(
            (0, this.SET_TIMEOUT)(
              () => this.openCell(e),
              150 + Math.random() * 550,
            ),
          ),
          Math.random() < 0.5)
        ) {
          let f = this.YPE(e);
          f != null &&
            this.Ea.push(
              (0, this.SET_TIMEOUT)(
                () => this.openCell(f),
                150 + Math.random() * 550,
              ),
            );
        }
      } else
        this.Ea.push(
          (0, this.SET_TIMEOUT)(() => {
            var f = this.ZPE() ? 3250 : 2250;
            this.Ea.push(
              (0, this.SET_TIMEOUT)(() => {
                this.showFinishPopup(true);
              }, f),
            );
          }, 750),
        );
      this.$PE(b);
      this.showingFinishPopup || this.playMineSound();
    }
    if (!this.oa[b.x][b.y].isMine && this.oa[b.x][b.y].mineCount === 0) {
      b = this.getRealCellNeighbors(b);
      for (let e = 0; e < b.length; e++) {
        var d = b[e];
        this.oa[d.x][d.y].cellDug ||
          ((d = this.openCell(d)),
          (c.cellsDug += d.cellsDug),
          (c.mineCount = Math.max(c.mineCount, d.mineCount)),
          (c.totalValue = Math.max(c.totalValue, d.totalValue)));
      }
    }
    return c;
  };
  ZPE = function () {
    var b = false;
    for (let c = 0; c < this.Aa.width; c++)
      for (let d = 0; d < this.Aa.height; d++) {
        let e = this.oa[c][d];
        e.flagCount &&
          !e.isMine &&
          (throwAwayFlag(this, new Point(c, d), e.flagCount), (b = true));
      }
    b && this.playSound("UNPLANT_FLAG");
    this.Tk = true;
    return b;
  };
  YPE(b) {
    for (var c = 1; c < 15; c++) {
      let d,
        e,
        f = b.y - c;
      for (e = b.x - c; e <= b.x + c; e++)
        if (((d = new Point(e, f)), this.bQE(d))) return d;
      f = b.y + c;
      for (e = b.x - c; e <= b.x + c; e++)
        if (((d = new Point(e, f)), this.bQE(d))) return d;
      e = b.x - c;
      for (f = b.y - c + 1; f < b.y + c; f++)
        if (((d = new Point(e, f)), this.bQE(d))) return d;
      e = b.x + c;
      for (f = b.y - c + 1; f <= b.y + c; f++)
        if (((d = new Point(e, f)), this.bQE(d))) return d;
    }
    for (b = 0; b < this.Aa.width; b++)
      for (c = 0; c < this.Aa.height; c++)
        if (this.bQE(new Point(b, c))) return new Point(b, c);
    return null;
  }
  bQE = function (b) {
    return (
      this.isCellInGrid(b) &&
      this.oa[b.x][b.y].isMine &&
      !this.oa[b.x][b.y].FLb &&
      !this.oa[b.x][b.y].flagCount
    );
  };
  $PE(b) {
    for (let d = 0; d < 10; d++) {
      var c = this.cellCoordinateToPixelCoordinate(b);
      c = new Point(
        c.x + Math.random() * this.cellSize,
        c.y + Math.random() * this.cellSize,
      );
      let e = RGBArrayToHex(
        mixDarken(hexToRGB(this.oa[b.x][b.y].color), Math.random() * 0.2),
      );
      c = {
        pos: c,
        Fe: new Point(Math.random() * 2 * 10 - 10, Math.random() * -35),
        angle: 0,
        V_: 0,
        color: e,
        size: 2 + Math.random() * 2,
        midpoint: 0,
      };
      c.Fe.y > -15 && (c.Fe.y = -15);
      Math.abs(c.Fe.x) < 5 && (c.Fe.x = 5 * (c.Fe.x > 0 ? 1 : -1));
      c.midpoint = c.pos.x + c.Fe.x * 2;
      this.Za.push(c);
    }
  }
  resetState() {
    this.cameraPan = new Point(
      this.adventure && !this.adventure?.endless && this.adventure?.level < 1
        ? Math.min((this.adventure.lastLevel - 3) * this.cellSize * -6, 0)
        : 0,
      0,
    );
    this.cameraZoom = 1;
    this.powerups = this.adventure ? this.adventure.powerups : this.powerups;
    this.coins = this.adventure ? this.adventure.coins : this.coins;
    this.lives = this.adventure ? this.adventure.lives : 3;
    this.maxTime = 0;
    this.ninePosition = new Point(
      Math.floor(this.Aa.width / 2),
      Math.floor(this.Aa.height / 2),
    );
    this.nineRotationDelta = 0.4;
    this.nineScale = 0;
    this.tenPosition = new Point(
      Math.floor(this.Aa.width / 2),
      Math.floor(this.Aa.height / 2),
    );
    this.lastTenClicked = 0;
    this.tenTimer = 0;
    this.nineRotation = 0;
    this.bossBattle = this.nine || this.ten || this.eleven;
    this.bossIntro = this.bossBattle;
    this.clearMobileSelectedTile();
    for (let a = 0; a < this.Ea.length; a++) window.clearTimeout(this.Ea[a]);
    this.Ea = [];
    this.createGrid();
    //setHtmlDisplays(this);
    this.APE();
    //this.totalMineCount = this.Bd[this.difficulty];
    this.Tk = this.didWin = this.Ij = this.startedGame = false;
    this.flagCount = this.Ao = this.Mb = this.Va = 0;
    this.Sa =
      this.readyToChord =
      this.rightClicking =
      this.leftClicking =
        false;
    this.Ab = null;
    this.mousePosition = null;
    this.Qc = 0;
    this.Lc = false;
    this.Wb = -1;
    this.Zc = this.Yb = this.Bb = 0;
    this.wb = [];
    this.Za = [];
    this.glowParticles = [];
    this.ob = [];
    this.Ua = [];
    this.Dc = false;
    this.Ce = 0;
    this.showFinishPopup(false);
    this.digUpTitleScreenPage();
  }
  cutGrid(cutout) {
    if (!cutout) {
      return;
    }
    var canvas = document.createElement("canvas"),
      ctx;

    canvas.width = this.Aa.width;
    canvas.height = this.Aa.height;
    ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(cutout, 0, 0);
    for (let b = 0; b < this.Aa.width; b++) {
      for (let c = 0; c < this.Aa.height; c++) {
        if (ctx.getImageData(b, c, 1, 1).data[2] == 255) {
          this.oa[b][c].enabled = false;
        }
      }
    }
  }
  newCell(props) {
    return Object.assign(
      {
        enabled: true,
        isBossTile: false,
        isMine: false,
        mineValue: 0,
        FLb: false,
        mgd: 0,
        flagCount: 0,
        uNb: -1,
        cellDug: false,
        mineCount: 0,
        value: 0,
        color:
          this.MINE_COLORS[Math.floor(Math.random() * this.MINE_COLORS.length)],
        powerup: null,
      },
      props || {},
    );
  }
  chipAwayCell(coordinate, isMine, dig) {
    let cellDug = false;
    if (dig) {
      cellDug = this.oa[coordinate.x][coordinate.y].cellDug;
    }
    this.wb.push({
      pos: this.cellCoordinateToPixelCoordinate(coordinate),
      Fe: isMine
        ? new Point(0, -30)
        : new Point(Math.random() * 2 * 10 - 10, Math.random() * -20),
      angle: 0,
      V_: Math.random() * 2 * 10 - 10,
      color:
        (coordinate.x + coordinate.y) % 2 === 0
          ? this.currentTheme[cellDug ? 2 : 0]
          : this.currentTheme[cellDug ? 3 : 1],
      size: 1 + Math.random() * 0.2,
      midpoint: 0,
    });
  }
  createGrid = function (noReset, chipOthers) {
    if (!noReset) {
      this.oa = Array(this.Aa.width);
    }
    for (let b = 0; b < this.Aa.width; b++) {
      if (!noReset) {
        this.oa[b] = Array(this.Aa.height);
      }
      for (let c = 0; c < this.Aa.height; c++) {
        if (noReset && chipOthers && this.oa[b][c].cellDug) {
          this.chipAwayCell({ x: b, y: c }, false, true);
        }
        this.oa[b][c] = this.newCell(
          this.oa[b]?.[c] ? { color: this.oa[b][c].color } : null,
        );
      }
    }
    this.cutGrid(this.cutout);
    if (this.adventure?.level < 1) {
      this.createAdventureMap();
    }
  };
  isTileNine(b) {
    return (
      this.nine &&
      !this.bossIntro &&
      b.x == this.ninePosition.x &&
      b.y === this.ninePosition.y
    );
  }
  isTileAdjacentNine = function (b) {
    return (
      this.nine &&
      !this.bossIntro &&
      !this.isTileNine(b) &&
      Math.abs(b.x - this.ninePosition.x) < 2 &&
      Math.abs(b.y - this.ninePosition.y) < 2
    );
  };
  isCellDug(b, c) {
    const isTen =
      this.ten &&
      !this.bossIntro &&
      b.x === this.tenPosition.x &&
      b.y === this.tenPosition.y;
    if (c) {
      return (
        this.oa[b.x][b.y].enabled &&
        (this.oa[b.x][b.y].cellDug ||
          isTen ||
          this.isTileNine(b) ||
          this.isTileAdjacentNine(b))
      );
    }
    return (
      !this.oa[b.x][b.y].enabled ||
      this.oa[b.x][b.y].cellDug ||
      this.isTileNine(b) ||
      isTen ||
      this.isTileAdjacentNine(b)
    );
  }
  drawCell(b, force) {
    var c = force
      ? this.newCell({
          enabled: true,
          cellDug: true,
          isTen: true,
        })
      : this.oa[b.x][b.y];
    const isNine = this.isTileNine(b),
      isAdjacentNine = this.isTileAdjacentNine(b),
      isTen =
        this.ten &&
        !this.bossIntro &&
        b.x === this.tenPosition.x &&
        b.y === this.tenPosition.y;
    this.drawCellPart(
      b,
      !c.enabled
        ? "DISABLED"
        : isTen
          ? "ADJACENT"
          : (c.isMine && c.cellDug && !c.flagCount) || isAdjacentNine || isNine
            ? "DETONATED_MINE"
            : c.flagCount
              ? !c.isMine && this.Tk
                ? "BAD_FLAG"
                : "FLAG"
              : c.cellDug
                ? c.mineCount !== 0
                  ? "ADJACENT"
                  : "DUG"
                : "GRASS",
      c,
    );
  }
  darkenColor(color, amount) {
    color = hexToRGB(color);
    return RGBArrayToHex(
      amount < 0
        ? mixLighten(color, Math.abs(amount))
        : mixDarken(color, amount),
    );
  }
  invertColor(color) {
    color = hexToRGB(color);
    return RGBArrayToHex(color.map((component) => 255 - component));
  }
  colorToColor(base, target, amount) {
    base = hexToRGB(base);
    target = hexToRGB(target);
    return RGBArrayToHex(mixColors(target, base, amount));
  }
  eQE(b, tile) {
    const isNine = this.isTileNine(b),
      isAdjacentNine = this.isTileAdjacentNine(b),
      cellDug = tile.isTen || this.isCellDug(b);
    var c =
        (b.equals(this.Ab) ||
          (this.IS_TITLE_SCREEN &&
            (this.TITLE_SCREEN_PAGE === "endless" ||
              this.TITLE_SCREEN_PAGE === "adventure") &&
            this.difficulty === tile.value)) &&
        (!cellDug || tile.mineCount !== 0) &&
        tile.enabled,
      d =
        this.Ab === null ||
        !(
          this.readyToChord ||
          (this.leftClicking &&
            !this.Sa &&
            (this.rightClicking || (this.leftClicking && this.Sa)))
        ) ||
        cellDug ||
        tile.flagCount
          ? this.Ba === null ||
            !this.isCellDug(new Point(this.Ba.x, this.Ba.y), true) ||
            cellDug ||
            tile.flagCount
            ? false
            : Math.abs(b.x - this.Ba.x) <= 1 && Math.abs(b.y - this.Ba.y) <= 1
          : Math.abs(b.x - this.Ab.x) <= 1 && Math.abs(b.y - this.Ab.y) <= 1;
    this.Ij || (!c && !d)
      ? this.Yb > 0 && !cellDug
        ? (this.context.fillStyle = this.darkenColor(
            this.context.fillStyle,
            -(this.Yb / 800) / 2,
          ))
        : (this.Ij && tile.FLb) ||
          (((this.bossIntro &&
            b.x === Math.floor(this.Aa.width / 2) &&
            b.y === Math.floor(this.Aa.height / 2) && !cellDug) ||
            tile.blink) &&
            ((c = (1 - (Date.now() % 1000) / 600) * 0.85),
            c > 0 &&
              (this.context.fillStyle = this.darkenColor(
                this.context.fillStyle,
                Math.min(0, -c),
              ))))
      : (this.context.fillStyle = this.darkenColor(
          this.context.fillStyle,
          -0.25,
        ));
    this.context.fillRect(
      b.x * this.cellSize,
      b.y * this.cellSize,
      this.cellSize,
      this.cellSize,
    );
  }
  fQE(b, c, d) {
    let a = this;
    var e = d.y;
    d = a.Wb - e * 0.05;
    if (d < 0) return b;
    if (d > 1)
      return (
        (d = Math.max(1, a.Wb - e * 0.2)),
        (d = 2 * Math.PI * (((d - 1) % 8) / 8)),
        (d = (Math.sin(d + (3 * Math.PI) / 2) + 1) / 2),
        (a =
          c === this.currentTheme[5]
            ? this.currentTheme[4]
            : c === this.currentTheme[4]
              ? this.currentTheme[5]
              : c),
        (c = hexToRGB(c)),
        (a = hexToRGB(a)),
        RGBArrayToHex(mixColors(a, c, d))
      );
    a = hexToRGB(b);
    c = hexToRGB(c);
    return RGBArrayToHex(mixColors(c, a, d));
  }
  drawCellPart(b, c, tile) {
    const isNine = this.isTileNine(b) && !tile.isTen,
      isAdjacentNine = this.isTileAdjacentNine(b) && !tile.isTen,
      isTen = this.ten && !this.bossIntro && tile.isTen;
    switch (c) {
      case "DISABLED":
        this.context.fillStyle = this.currentTheme[6];
        this.eQE(b, tile);
        break;
      case "GRASS":
        this.context.fillStyle =
          (b.x + b.y) % 2 === 0
            ? this.fQE(this.currentTheme[0], this.currentTheme[9], b)
            : this.fQE(this.currentTheme[1], this.currentTheme[10], b);
        this.eQE(b, tile);
        if (this.powerup && b.equals(this.Ab)) {
          this.context.drawImage(
            this.itemTextures[this.powerup],
            b.x * this.cellSize,
            b.y * this.cellSize,
            this.cellSize,
            this.cellSize,
          );
        }
        break;
      case "DUG":
        this.context.fillStyle =
          (b.x + b.y) % 2 === 0
            ? this.fQE(this.currentTheme[2], this.currentTheme[4], b)
            : this.fQE(this.currentTheme[3], this.currentTheme[5], b);
        this.eQE(b, tile);
        this.context.strokeStyle = this.currentTheme[8];
        let k = Math.round(this.cellSize * 0.08) / 2;
        if (isTen) {
          this.context.strokeRect(
            b.x * this.cellSize + k,
            b.y * this.cellSize + k,
            this.cellSize - 2 * k,
            this.cellSize - 2 * k,
          );
        }
        if (tile.powerup && tile.mineCount === 0) {
          this.context.drawImage(
            this.itemTextures[tile.powerup],
            b.x * this.cellSize,
            b.y * this.cellSize,
            this.cellSize,
            this.cellSize,
          );
        }
        if (this.powerup && b.equals(this.Ab) && tile.mineCount === 0) {
          this.context.drawImage(
            this.itemTextures[this.powerup],
            b.x * this.cellSize,
            b.y * this.cellSize,
            this.cellSize,
            this.cellSize,
          );
        }
        break;
      case "ADJACENT":
        this.drawCellPart(b, "DUG", tile);
        let d = isTen
          ? Math.max(10 - Math.floor(this.tenTimer / 1000), 0)
          : isNine
            ? 9
            : tile.value;
        let color = this.NUMBER_COLORS[Math.abs(isTen ? 10 : d) - 1] || "#FFF";
        if (typeof d === "string") {
          color = "#000";
        }
        c = this.cellSize * 0.62 * (d.toString().length > 1 ? 0.8 : 1);
        this.context.strokeStyle = "white";
        this.context.lineWidth = Math.round(this.cellSize * 0.08);
        this.context.font = `bold ${c}pt Roboto, sans-serif`;
        this.context.textAlign = "center";
        this.context.textBaseline = "alphabetic";
        this.context.fillStyle = this.fQE(
          tile.value < 0 ? this.invertColor(color) : color,
          (b.x + b.y) % 2 === 0 ? this.currentTheme[4] : this.currentTheme[5],
          b,
        );
        /*a.context.strokeText(
          d.toString(),
          b.x * a.cellSize + a.cellSize / 2,
          b.y * a.cellSize + c + (a.cellSize - c) / 2.1,
        );*/
        this.context.fillText(
          d.toString(),
          b.x * this.cellSize + this.cellSize / 2,
          b.y * this.cellSize + c + (this.cellSize - c) / 2.1,
        );
        if (tile.powerup && !isNine) {
          this.context.drawImage(
            this.itemTextures[tile.powerup],
            b.x * this.cellSize,
            b.y * this.cellSize,
            this.cellSize,
            this.cellSize,
          );
        }
        if (this.powerup && b.equals(this.Ab)) {
          this.context.drawImage(
            this.itemTextures[this.powerup],
            b.x * this.cellSize,
            b.y * this.cellSize,
            this.cellSize,
            this.cellSize,
          );
        }
        break;
      case "FLAG":
        let texture =
          tile.flagCount < 0
            ? tile.flagCount === -2
              ? this.ANTI_DOUBLE_FLAG_PLANT
              : this.ANTI_FLAG_PLANT
            : tile.flagCount > 1
              ? this.DOUBLE_FLAG_PLANT
              : this.zg;
        this.drawCellPart(b, "GRASS", tile);
        texture.render(
          Math.min(Math.floor(tile.uNb), 9),
          new Point(b.x * this.cellSize, b.y * this.cellSize),
          new Point(0, 0),
          0,
          this.cellSize / texture.getWidth(),
        );
        break;
      case "BAD_FLAG":
        this.drawCellPart(b, "GRASS", tile);
        this.context.drawImage(
          this.Hi,
          b.x * this.cellSize,
          b.y * this.cellSize,
          this.cellSize,
          this.cellSize,
        );
        break;
      case "DETONATED_MINE":
        this.context.fillStyle = tile.color;
        this.eQE(b, tile);
        this.drawCellPart(b, "MINE", tile);
        break;
      case "MINE":
        this.context.fillStyle = this.darkenColor(tile.color, 0.35);
        tile.mineValue < 0 &&
          (this.context.fillStyle = this.darkenColor(tile.color, -0.35));
        this.context.beginPath();
        if (Math.abs(tile.mineValue) === 2) {
          this.context.arc(
            b.x * this.cellSize + this.cellSize / 2 - this.cellSize / 10,
            b.y * this.cellSize + this.cellSize / 2 + this.cellSize / 10,
            this.cellSize / 4,
            0,
            2 * Math.PI,
            false,
          );
          this.context.arc(
            b.x * this.cellSize + this.cellSize / 2 + this.cellSize / 10,
            b.y * this.cellSize + this.cellSize / 2 - this.cellSize / 10,
            this.cellSize / 4,
            0,
            2 * Math.PI,
            false,
          );
        } else {
          this.context.arc(
            b.x * this.cellSize + this.cellSize / 2,
            b.y * this.cellSize + this.cellSize / 2,
            this.cellSize / 4,
            0,
            2 * Math.PI,
            false,
          );
        }
        this.context.fill();
        break;
    }
    this.Ba &&
      this.Ba.equals(b) &&
      ((this.context.strokeStyle = this.currentTheme[6]),
      (this.context.lineWidth = this.cellSize / 10),
      this.context.beginPath(),
      this.context.rect(
        b.x * this.cellSize,
        b.y * this.cellSize,
        this.cellSize,
        this.cellSize,
      ),
      this.context.stroke(),
      this.context.setTransform(1, 0, 0, 1, 0, 0),
      this.La !== null &&
        ((this.context.fillStyle = this.currentTheme[6]),
        this.context.beginPath(),
        this.context.arc(
          this.La.x,
          this.La.y,
          this.buttonRadius,
          0,
          2 * Math.PI,
          false,
        ),
        this.context.fill(),
        (b = this.buttonRadius * 2.4),
        this.context.drawImage(
          this.Pi,
          this.La.x - b / 2,
          this.La.y - b / 2,
          b,
          b,
        )),
      this.Ma !== null &&
        ((this.context.fillStyle = this.currentTheme[6]),
        this.context.beginPath(),
        this.context.arc(
          this.Ma.x,
          this.Ma.y,
          this.buttonRadius,
          0,
          2 * Math.PI,
          false,
        ),
        this.context.fill(),
        (b = this.buttonRadius * 2.25),
        this.context.drawImage(
          this.FLAG_ICON,
          this.Ma.x - b / 2.25,
          this.Ma.y - b / 2,
          b,
          b,
        )),
      this.Ha !== null &&
        ((b = this.buttonRadius * 0.75),
        (this.context.fillStyle = this.currentTheme[6]),
        this.context.beginPath(),
        this.context.arc(this.Ha.x, this.Ha.y, b, 0, 2 * Math.PI, false),
        this.context.fill(),
        (b *= 1.5),
        this.context.drawImage(
          this.Sf,
          this.Ha.x - b / 2,
          this.Ha.y - b / 2,
          b,
          b,
        )),
      this.context.setTransform(1, 0, 0, 1, this.Ca.width, this.Ca.height));
  }
  renderTopBar() {
    let ratio = this.getDevicePixelRatio();
    this.context.setTransform(1, 0, 0, 1, 0, 0);
    this.context.fillStyle = this.currentTheme[7];
    this.context.fillRect(0, 0, this.canvas.width, 60 * ratio);

    let symbolWidth = 38 * ratio;
    let symbolHeight = 38 * ratio;
    let symbolRightMargin = 3 * ratio;
    let textWidth = 60 * ratio;
    let imageStartY = 30 * ratio - symbolHeight / 2;
    let totalWidth = symbolWidth * 3 + symbolRightMargin * 3 + textWidth * 3;
    let powerupButtonWidth = 96 * ratio;
    let left = this.canvas.width / 2 - totalWidth / 2;

    this.context.fillStyle = "#FFF";
    this.context.textAlign = "left";
    this.context.textBaseline = "middle";
    this.context.font = `${20 * ratio}px Roboto`;
    this.context.drawImage(
      this.HEART_ICON,
      left,
      imageStartY - 1,
      symbolWidth,
      symbolHeight,
    );
    left += symbolWidth + symbolRightMargin;
    this.context.fillText(this.IS_TITLE_SCREEN ? "\u2013\u2013\u2013" : Math.max(this.lives, 0), left, 32 * ratio);
    left += textWidth;
    this.context.drawImage(
      this.FLAG_ICON,
      left,
      imageStartY,
      symbolWidth,
      symbolHeight,
    );
    left += symbolWidth + symbolRightMargin;
    this.context.fillText(
      this.getDisplayValue(this.totalMineCount - this.flagCount),
      left,
      32 * ratio,
    );
    left += textWidth;
    if (this.maxTime) {
      this.context.fillStyle = "#F00";
      this.context.fillRect(
        left,
        0,
        symbolWidth + symbolRightMargin + textWidth,
        60 * ratio,
      );
      this.context.fillStyle = "#FFF";
    }
    this.context.drawImage(
      this.CLOCK_ICON,
      left,
      imageStartY,
      symbolWidth,
      symbolHeight,
    );
    left += symbolWidth + symbolRightMargin;
    this.context.fillText(
      this.getDisplayValue(
        (this.maxTime ? this.maxTime - this.Mb : this.Mb) / 1000,
      ),
      left,
      32 * ratio,
    );
    left += textWidth;

    this.context.setTransform(1, 0, 0, 1, this.Ca.width, this.Ca.height);
  }
  APE() {
    if (true) {
      var renderWidth = Math.min(
        Math.ceil(
          (this.Aa.width - this.cameraPan.x / this.cellSize) / this.cameraZoom,
        ),
        this.Aa.width,
      );
      var renderHeight = Math.min(
        Math.ceil(
          (this.Aa.height - this.cameraPan.y / this.cellSize) / this.cameraZoom,
        ),
        this.Aa.height,
      );
      this.context.fillStyle = this.currentTheme[6];
      this.context.fillRect(0, 0, this.canvas.height, this.canvas.height);
      this.context.translate(this.cameraPan.x, this.cameraPan.y);
      this.context.scale(this.cameraZoom, this.cameraZoom);
      if (this.bossIntro) {
        let now = Date.now(),
          centerCell = this.oa[this.ninePosition.x][this.ninePosition.y];
        if (
          !centerCell.cellDug &&
          (now - centerCell.mgd > 1000 || centerCell.mgd === 0)
        ) {
          centerCell.mgd = now;
        }
      }
      for (var b = 0; b < renderWidth; b++)
        for (var c = 0; c < renderHeight; c++)
          this.isCellDug(new Point(b, c)) &&
            !(
              (this.oa[b][c].isMine && !this.isTileNine(new Point(b, c))) ||
              this.isTileAdjacentNine(new Point(b, c))
            ) &&
            this.drawCell(new Point(b, c));
      this.context.fillStyle = this.currentTheme[8];
      b = Math.round(this.cellSize * 0.08);

      for (c = 0; c < renderWidth; c++)
        for (var d = 0; d < renderHeight; d++) {
          var e = new Point(c, d);
          (!this.isCellDug(e, true) ||
            (this.oa[e.x][e.y].FLb && !this.isTileNine(this, e)) ||
            this.isTileAdjacentNine(e)) &&
            ((e.x > 0 && this.isCellDug(new Point(e.x - 1, e.y), true)) ||
              (e.y > 0 && this.isCellDug(new Point(e.x, e.y - 1), true)) ||
              (e.x < this.Aa.width - 1 &&
                this.isCellDug(new Point(e.x + 1, e.y), true)) ||
              (e.y < this.Aa.height - 1 &&
                this.isCellDug(new Point(e.x, e.y + 1), true))) &&
            this.context.fillRect(
              e.x * this.cellSize - b,
              e.y * this.cellSize - b,
              this.cellSize + 2 * b,
              this.cellSize + 2 * b,
            );
        }
    }
    for (b = 0; b < renderWidth; b++)
      for (c = 0; c < renderHeight; c++)
        (this.isCellDug(new Point(b, c), true) &&
          !(this.oa[b][c].FLb || this.isTileAdjacentNine(new Point(b, c)))) ||
          this.drawCell(new Point(b, c));

    if (this.nine && this.maxTime) {
      let flowerSize = this.cellSize * 2.6;
      this.context.save();
      this.context.translate(
        (this.ninePosition.x + 0.5) * this.cellSize,
        (this.ninePosition.y + 0.5) * this.cellSize,
      );
      this.context.rotate((this.nineRotation * Math.PI) / 180);
      this.context.scale(this.nineScale, this.nineScale);
      this.context.drawImage(
        this.NINE_FLOWER,
        -flowerSize / 2,
        -flowerSize / 2,
        flowerSize,
        flowerSize,
      );
      this.context.restore();
      this.context.font = `bold ${this.cellSize * 0.62}pt Roboto, sans-serif`;
      this.context.textAlign = "center";
      this.context.textBaseline = "alphabetic";
      this.context.fillStyle = this.NUMBER_COLORS[8];
      this.context.fillText(
        "9",
        this.ninePosition.x * this.cellSize + this.cellSize / 2,
        this.ninePosition.y * this.cellSize +
          this.cellSize * 0.62 +
          (this.cellSize - this.cellSize * 0.62) / 2.1,
      );
    }
    if (this.ten && !this.bossIntro) {
      this.context.fillStyle = this.colorToColor(
        this.NUMBER_COLORS[9],
        this.NUMBER_COLORS[2],
        this.tenTimer / 10000,
      );
      this.context.beginPath();
      this.context.arc(
        this.tenPosition.x * this.cellSize + this.cellSize / 2,
        this.tenPosition.y * this.cellSize + this.cellSize / 2,
        this.getTenRadius(),
        0,
        Math.PI * 2,
      );
      this.context.closePath();
      this.context.fill();
      this.drawCell(this.tenPosition, true);
    }
    if (this.IS_TITLE_SCREEN) {
      let myself = this;
      function drawText(text, x, y) {
        myself.context.fillText(
          text,
          x * myself.cellSize + myself.cellSize / 2,
          y * myself.cellSize +
            myself.cellSize * 0.62 +
            (myself.cellSize - myself.cellSize * 0.62) / 2.1, // grrr...
        );
      }
      this.context.font = `bold ${this.cellSize * 0.62}pt Roboto, sans-serif`;
      this.context.textAlign = "center";
      this.context.fillStyle = "#242424";
      switch (this.TITLE_SCREEN_PAGE) {
        case "main":
          this.context.drawImage(
            this.LOGO,
            2.5 * this.cellSize,
            2 * this.cellSize,
            13 * this.cellSize,
            (13 * this.cellSize) / 5.5,
          );

          drawText("ADVENTURE", 9, 6);
          drawText("FREE PLAY", 9, 8);
          drawText("ENDLESS", 9, 10);
          break;
        case "free":
          drawText("PLAY", 15, 12);
          break;
        case "credits":
          drawText("Google Minesweeper", 9.5, 1);
          drawText("developed by Google Inc.", 9.5, 2);

          drawText("Game modded by", 9.5, 4);
          drawText("d016", 9.5, 5);

          drawText("Game inspired by", 9.5, 7);
          drawText("Minesweeper Plus", 9.5, 8);

          drawText("Music partially based by", 9.5, 10);
          drawText("yuumiyam's \"Google Minesweeper:", 9.5, 11);
          drawText('Final Boss Theme" series', 9.5, 12);
          break;
        case "endless":
          drawText("Want to challenge yourself?", 8.5, 3);
          drawText("Each stage only gets harder and harder,", 8.5, 4);
          drawText("So see how far you can get!", 8.5, 5);

          drawText("DIFFICULTY", 8, 8);
          drawText("PLAY", 15, 12);
          break;
        case "adventure":
          drawText("Let's go on an adventure!", 8.5, 3);
          drawText("There are nine stages,", 8.5, 4);
          drawText("can you beat them?", 8.5, 5);

          drawText("DIFFICULTY", 8, 8);
          drawText("PLAY", 15, 12);
          break;
        case "endAdventure1":
          drawText("YOU DID IT!", 8.5, 3.8);
          drawText("But don't rest just yet...", 8.5, 4.8);
          drawText("Nine shall return soon!!", 8.5, 5.8);
          drawText("FINISH", 8.5, 11.8);
        case "endAdventure2":
          drawText("YOU LOST!", 8.5, 3.8);
          drawText("But don't worry...", 8.5, 4.8);
          drawText("You can try again!!", 8.5, 5.8);
          drawText("FINISH", 8.5, 11.8);
      }
    }
    this.context.globalCompositeOperation = "lighter";
    for (b = 0; b < this.glowParticles.length; b++) {
      c = this.glowParticles[b];
      let gradient = this.context.createRadialGradient(
        c.pos.x,
        c.pos.y,
        0,
        c.pos.x,
        c.pos.y,
        c.size,
      );
      gradient.addColorStop(0, "#FFF2");
      gradient.addColorStop(1, "#0000");
      this.context.globalAlpha = c.opacity;
      this.context.fillStyle = gradient;
      this.context.beginPath();
      this.context.arc(c.pos.x, c.pos.y, c.size, 0, Math.PI * 2);
      this.context.closePath();
      this.context.fill();
    }
    this.context.globalAlpha = 1;
    this.context.globalCompositeOperation = "source-over";
    this.context.setTransform(1, 0, 0, 1, 0, 0);
    this.context.fillStyle = this.currentTheme[6];
    this.context.fillRect(0, 0, this.Ca.width, this.canvas.height);
    this.context.fillRect(
      this.canvas.width - this.Ca.width,
      0,
      this.Ca.width,
      this.canvas.height,
    );
    this.context.fillRect(0, 0, this.canvas.width, this.Ca.height);
    this.context.fillRect(
      0,
      this.canvas.height - this.Ca.height + 60 * this.getDevicePixelRatio(),
      this.canvas.width,
      this.Ca.height,
    );
    this.context.setTransform(1, 0, 0, 1, this.Ca.width, this.Ca.height);
    this.Ba && this.drawCell(this.Ba);
    for (b = 0; b < this.Ua.length; b++) {
      c = this.Ua[b];
      if (c.size <= 0) continue;
      e = Math.round(c.pos.x);
      var f = Math.round(c.pos.y);
      let g = (c.angle * Math.PI) / 180;
      g += (c.J8d ? 1 : -1) * c.size;
      d = c.radius * c.size;
      this.context.save();
      this.context.translate(
        e * this.cameraZoom + this.cameraPan.x,
        f * this.cameraZoom + this.cameraPan.y,
      );
      this.context.scale(this.cameraZoom, this.cameraZoom);
      this.context.rotate(g);
      switch (c.type) {
        case 0:
          this.context.fillStyle = c.color;
          this.context.beginPath();
          this.context.arc(0, 0, d, 0, 2 * Math.PI, false);
          this.context.fill();
          this.context.fillStyle = this.darkenColor(c.color, 0.2);
          this.context.beginPath();
          this.context.arc(0, 0, d * 0.3, 0, 2 * Math.PI, false);
          this.context.fill();
          break;
        case 1:
          e = d * 2;
          f = e / 3;
          this.context.fillStyle = c.color;
          this.context.fillRect(-(e / 2), -(f / 2), e, f);
          this.context.rotate(Math.PI / 3);
          this.context.fillRect(-(e / 2), -(f / 2), e, f);
          this.context.rotate(-Math.PI / 3);
          this.context.rotate((2 * Math.PI) / 3);
          this.context.fillRect(-(e / 2), -(f / 2), e, f);
          this.context.rotate((-2 * Math.PI) / 3);
          this.context.fillStyle = this.darkenColor(c.color, 0.2);
          this.context.beginPath();
          this.context.arc(0, 0, d * 0.4, 0, 2 * Math.PI, false);
          this.context.fill();
          break;
        case 2:
          d *= 2 / 3;
          this.context.fillStyle = c.color;
          this.context.scale(2, 1);
          this.context.beginPath();
          this.context.arc(0, 0, d, 0, 2 * Math.PI, false);
          this.context.fill();
          this.context.scale(0.5, 2);
          this.context.beginPath();
          this.context.arc(0, 0, d, 0, 2 * Math.PI, false);
          this.context.fill();
          this.context.scale(1, 0.5);
          this.context.fillStyle = this.darkenColor(c.color, 0.2);
          this.context.beginPath();
          this.context.arc(0, 0, d * 0.5, 0, 2 * Math.PI, false);
          this.context.fill();
          break;
        case 3:
          ((e = d * 2),
            (this.context.fillStyle = c.color),
            this.context.fillRect(-(e / 2), -(e / 2), e, e),
            this.context.rotate(Math.PI / 4),
            this.context.fillRect(-(e / 2), -(e / 2), e, e),
            this.context.rotate(-Math.PI / 4),
            (this.context.fillStyle = this.darkenColor(c.color, 0.2)),
            this.context.beginPath(),
            this.context.arc(0, 0, d * 0.5, 0, 2 * Math.PI, false),
            this.context.fill());
      }
      this.context.restore();
    }
    for (b = 0; b < this.Za.length; b++)
      ((c = this.Za[b]),
        (d = Math.round(c.pos.x + this.cellSize / 6)),
        (e = Math.round(c.pos.y + this.cellSize / 9)),
        (f = c.Fe.x * 0.025),
        this.context.save(),
        this.context.translate(
          d * this.cameraZoom + this.cameraPan.x,
          e * this.cameraZoom + this.cameraPan.y,
        ),
        this.context.scale(this.cameraZoom, this.cameraZoom),
        this.context.rotate(f),
        (d = Math.min(1, c.size)),
        (this.context.fillStyle = c.color),
        this.context.fillRect(
          -(this.cellSize / 6) * d,
          -(this.cellSize / 9) * d,
          (this.cellSize / 3) * d,
          (this.cellSize / 4.5) * d,
        ),
        this.context.restore());
    for (b = 0; b < this.wb.length; b++)
      ((c = this.wb[b]),
        (d = Math.round(c.pos.x + this.cellSize / 2)),
        (e = Math.round(c.pos.y + this.cellSize / 2)),
        (f = (c.angle * Math.PI) / 180),
        this.context.save(),
        this.context.translate(
          d * this.cameraZoom + this.cameraPan.x,
          e * this.cameraZoom + this.cameraPan.y,
        ),
        this.context.scale(this.cameraZoom, this.cameraZoom),
        this.context.rotate(f),
        (d = Math.min(1, c.size)),
        (this.context.fillStyle = c.color),
        this.context.fillRect(
          -(this.cellSize / 2) * d,
          -(this.cellSize / 2) * d,
          this.cellSize * d,
          this.cellSize * d,
        ),
        this.context.restore());
    for (b = 0; b < this.ob.length; b++) {
      c = this.ob[b];
      let texture = c.texture;
      d = Math.round(c.pos.x + this.cellSize / 2);
      e = Math.round(c.pos.y + this.cellSize / 2);
      f = (c.angle * Math.PI) / 180;
      this.context.save();
      this.context.translate(
        d * this.cameraZoom + this.cameraPan.x,
        e * this.cameraZoom + this.cameraPan.y,
      );
      (this.context.scale(this.cameraZoom, this.cameraZoom),
        this.context.rotate(f));
      c = Math.min(1, c.size);
      this.context.drawImage(
        texture,
        -(this.cellSize / 2) * c,
        -(this.cellSize / 2) * c,
        this.cellSize * c,
        this.cellSize * c,
      );
      this.context.restore();
    }

    this.Bb > 0 &&
      (this.context.setTransform(1, 0, 0, 1, 0, 0),
      (c = (this.Bb / 1e3) * 8),
      (b = Math.random() * c - c / 2),
      (c = Math.random() * c - c / 2),
      this.context.canvas.height > 0 &&
        this.context.canvas.width > 0 &&
        (this.context.drawImage(this.context.canvas, b, c),
        this.context.setTransform(1, 0, 0, 1, this.Ca.width, this.Ca.height)));
    this.renderTopBar();
    this.drawMenuButton();
    this.popupTimer > 0 && this.drawFinishPopup();
  }
  drawMenuButton() {
    let ratio = this.getDevicePixelRatio();
    this.context.setTransform(1, 0, 0, 1, 0, 0);

    let buttonDimensions = new Rectangle(56 * ratio, 30 * ratio);
    let buttonPosition = new Point(20 * ratio, 15 * ratio);
    this.MENU_BUTTON_POS = new Point(20, 15);
    this.MENU_BUTTON_DIMENSIONS = buttonDimensions;

    this.context.fillStyle = "#FFF";
    this.context.textAlign = "center";
    this.context.textBaseline = "middle";
    this.context.font = `bold ${15 * ratio}px Roboto`;
    this.context.beginPath();
    this.context.roundRect(
      buttonPosition.x,
      buttonPosition.y,
      buttonDimensions.width,
      buttonDimensions.height,
      5 * ratio,
    );
    this.context.closePath();
    this.context.fill();
    this.context.fillStyle = "rgb(48, 48, 48)";
    this.context.fillText(
      "Menu",
      buttonPosition.x + buttonDimensions.width / 2 - 1,
      buttonPosition.y + buttonDimensions.height / 2 + 1,
    );
    this.context.setTransform(1, 0, 0, 1, this.Ca.width, this.Ca.height);
  }
  drawFinishPopup() {
    const ratio = this.getDevicePixelRatio();
    this.context.setTransform(1, 0, 0, 1, 0, 0);
    this.context.fillStyle = "#000";
    this.context.globalAlpha = this.popupTimer / 1000;
    this.context.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.context.globalAlpha = this.popupTimer / 500;
    let margin = 8 * ratio;
    let totalWidth = 300 * ratio;
    let backgroundHeight = 225 * ratio;
    let buttonHeight = 64 * ratio;
    let startingX = this.canvas.width / 2 - totalWidth / 2;
    let startingY = (backgroundHeight + margin + buttonHeight) / 2;

    let image = this.didWin ? this.WIN_IMAGE : this.LOSE_IMAGE;
    let imageHeight = 208 / 1.5 * ratio;

    this.context.fillStyle = "#4dc1f9";
    this.context.fillRect(startingX, startingY, totalWidth, backgroundHeight);
    this.context.drawImage(
      image,
      startingX,
      startingY + backgroundHeight - imageHeight,
      totalWidth,
      imageHeight,
    );

    this.context.textAlign = "center";
    this.context.textBaseline = "middle";
    this.context.font = `${20 * ratio}px Roboto`;

    this.context.fillStyle = "#4a752c";
    this.context.beginPath();
    this.context.roundRect(
      startingX,
      startingY + backgroundHeight + margin,
      totalWidth,
      buttonHeight,
      8 * ratio,
    );
    this.TRY_AGAIN_BUTTON_POS = new Point(
      startingX / ratio,
      (startingY + backgroundHeight + margin) / ratio,
    );
    this.context.closePath();
    this.context.fill();
    this.context.fillStyle = "#FFF";
    this.context.fillText(
      this.adventure ? "Continue" : this.didWin ? "Play Again" : "Try Again",
      startingX + totalWidth / 2,
      startingY + backgroundHeight + margin + buttonHeight / 2,
    );

    let middle = startingY + backgroundHeight / 2 - 30;
    this.context.textAlign = "left";
    this.context.font = `${28 * ratio}px Roboto`;
    this.context.drawImage(this.CLOCK_ICON, startingX + 40 * ratio, middle, 60 * ratio, 60 * ratio);
    this.context.fillText(
      Math.floor(this.Mb) / 1000,
      startingX + 40 * ratio + 60 * ratio + 10 * ratio,
      middle + 35 * ratio,
    );

    this.context.globalAlpha = 1;
    this.context.setTransform(1, 0, 0, 1, this.Ca.width, this.Ca.height);
  }
  digUpTitleScreenPage() {
    document.getElementById("freeplayMenu").style.display = "none";
    if (this.TITLE_SCREEN_PAGE === "go" && this.IS_TITLE_SCREEN) {
      this.IS_TITLE_SCREEN = false;
      //document.getElementById("menuDiv").style.opacity = "1";
      this.setAdventure();
      if (this.adventure) {
        this.setAdventureLevel();
        this.reset();
        return;
      }
      this.setFreePlaySettings();
      return;
    }
    this.createGrid(this, true, true);
    if (this.IS_TITLE_SCREEN) {
      // document.getElementById("menuDiv").style.opacity = "0.5";
      this.playSound("DIG_REVEAL_BIG");
      this.MODE = "";
      switch (this.TITLE_SCREEN_PAGE) {
        case "main":
          this.digTileForTitleSceen(6, 6, 1, "adventure");
          this.digTileForTitleSceen(7, 6, 0, "adventure");
          this.digTileForTitleSceen(8, 6, 0, "adventure");
          this.digTileForTitleSceen(9, 6, 0, "adventure");
          this.digTileForTitleSceen(10, 6, 0, "adventure");
          this.digTileForTitleSceen(11, 6, 0, "adventure");

          this.digTileForTitleSceen(6, 8, 2, "free");
          this.digTileForTitleSceen(7, 8, 0, "free");
          this.digTileForTitleSceen(8, 8, 0, "free");
          this.digTileForTitleSceen(9, 8, 0, "free");
          this.digTileForTitleSceen(10, 8, 0, "free");
          this.digTileForTitleSceen(11, 8, 0, "free");

          this.digTileForTitleSceen(6, 10, 3, "endless");
          this.digTileForTitleSceen(7, 10, 0, "endless");
          this.digTileForTitleSceen(8, 10, 0, "endless");
          this.digTileForTitleSceen(9, 10, 0, "endless");
          this.digTileForTitleSceen(10, 10, 0, "endless");
          this.digTileForTitleSceen(11, 10, 0, "endless");

          this.digTileForTitleSceen(16, 12, "i", "credits");
          break;
        case "adventure":
        case "endless":
          this.MODE = this.TITLE_SCREEN_PAGE;
          this.digTileForTitleSceen(1, 12, "<", "main");
          for (let b = 1; b < 17; b++) {
            for (let c = 3; c < 6; c++) {
              this.digTileForTitleSceen(b, c, 0);
            }
          }
          this.digTileForTitleSceen(6, 8, 0);
          this.digTileForTitleSceen(7, 8, 0);
          this.digTileForTitleSceen(8, 8, 0);
          this.digTileForTitleSceen(9, 8, 0);
          this.digTileForTitleSceen(10, 8, 0);

          this.digTileForTitleSceen(7, 9, 1);
          this.digTileForTitleSceen(8, 9, 2);
          this.digTileForTitleSceen(9, 9, 3);
          this.digTileForTitleSceen(10, 9, 4);
          this.digTileForTitleSceen(11, 9, 5);

          this.digTileForTitleSceen(14, 12, 0, "go");
          this.digTileForTitleSceen(15, 12, 0, "go");
          this.digTileForTitleSceen(16, 12, 0, "go");
          break;
        case "free":
          this.MODE = this.TITLE_SCREEN_PAGE;
          document.getElementById("freeplayMenu").style.display = "";

          this.digTileForTitleSceen(1, 12, "<", "main");

          this.digTileForTitleSceen(14, 12, 0, "go");
          this.digTileForTitleSceen(15, 12, 0, "go");
          this.digTileForTitleSceen(16, 12, 0, "go");
          break;
        case "credits":
          this.digTileForTitleSceen(1, 12, "<", "main");
          for (let b = 3; b < 17; b++) {
            for (let c = 0; c < 14; c++) {
              this.digTileForTitleSceen(b, c, 0);
            }
          }
          break;
        case "endAdventure1":
        case "endAdventure2":
          for (let b = 1; b < 17; b++) {
            for (let c = 4; c < 7; c++) {
              this.digTileForTitleSceen(b, c, 0);
            }
          }
          this.digTileForTitleSceen(7, 12, 0, "main");
          this.digTileForTitleSceen(8, 12, 0, "main");
          this.digTileForTitleSceen(9, 12, 0, "main");
          this.digTileForTitleSceen(10, 12, 0, "main");
          break;
      }
    }
  }
  digTileForTitleSceen(x, y, v, r) {
    this.oa[x][y].cellDug = true;
    this.oa[x][y].mineCount = v;
    this.oa[x][y].value = v;
    this.oa[x][y].role = r;
  }
  setAdventure() {
    this.adventure =
      this.MODE && this.MODE !== "free"
        ? {
            episode: 0,
            level: this.adventure?.level ?? (this.MODE !== "endless" ? 0 : 1),
            lastLevel:
              this.adventure?.lastLevel ?? (this.MODE !== "endless" ? 1 : 1),
            powerups: [],
            coins: this.adventure?.coins || 0,
            lives: this.adventure?.lives ?? 6,
            endless: this.MODE === "endless",
          }
        : null;
  }
  setFreePlaySettings() {
    this.adventure = null;
    this.Aa = new Rectangle(
      +document.getElementById("width").value,
      +document.getElementById("height").value,
    );
    this.createGrid();

    this.totalMineCount = +document.getElementById("mines").value;
    this.specialFx = !!document.getElementById("specialFx").checked;
    this.nine = !!document.getElementById("nine").checked;
    this.ten = !!document.getElementById("ten").checked;
    this.eleven = !!document.getElementById("eleven")?.checked;
    this.doubleMines = +document.getElementById("doublemines").value / 100;
    this.antiMines = +document.getElementById("antimines").value / 100;
    this.reset();
    document.getElementById("freeplayMenu").style.display = "none";
  }
  usePowerup(i) {
    let item = this.powerups[i];
    this.powerups = this.powerups.filter((e, t) => t !== i);
    this.powerup = item;
  }
  toMenu(page) {
    // this.Ij && _.fw(this.Ja("returnToMenu").el());
    this.MODE = "";
    this.adventure = null;
    this.IS_TITLE_SCREEN = true;
    this.TITLE_SCREEN_PAGE = page || "main";
    this.Aa = this.od[2];
    this.nine = false;
    this.ten = false;
    this.eleven = false;
    return this.reset();
  }
  reset() {
    Object.values(this.SOUNDS).forEach((sound) => sound.pause());
    this.totalPowerupCount = 0;
    this.setAdventureLevel();
    return this.Coa().then(() => {
      this.resetState();
      this.jd = true;
    });
  }
  getEndlessLevel(adventure, diff) {
    let level = adventure.level,
      width = diff + 5,
      height = diff + 5,
      density =
        Math.max(Math.log10(level * (diff / 2) + diff * 1.5) * 3 * diff, 0.01) /
        100,
      mineCount = 0;
    console.log(density);
    level % 2 == 0 ? (width += level) : (width += level - 1);
    level % 2 != 0 ? (height += level) : (height += level - 1);
    mineCount = Math.max(Math.floor(width * height * density), 1);
    return {
      name: `Stage ${level}`,
      level: level,
      mineCount,
      width,
      height,
      theme: Math.floor(Math.random() * this.THEME_COLORS.length),
    };
  }
  setAdventureLevel() {
    if (this.adventure) {
      let map =
        this.adventure.level < 1
          ? {
              name: "Map",
              level: 0,
              lastLevel: this.adventure?.lastLevel,
              mineCount: 0,
              width: 84,
              height: 14,
              theme:
                this.adventure?.lastLevel < 1
                  ? 0
                  : this.ADVENTURE_MAPS[this.adventure.episode][
                      Math.max(this.adventure.lastLevel - 1, 0)
                    ]?.theme || 0,
              isMap: true,
            }
          : this.adventure.endless
            ? this.getEndlessLevel(this.adventure, +this.difficulty)
            : Object.assign(
                {},
                this.ADVENTURE_MAPS[this.adventure.episode][
                  this.adventure.level - 1
                ],
              );
      if (Array.isArray(map.width)) {
        map.width = map.width[this.difficulty - 1];
      }
      if (Array.isArray(map.height)) {
        map.height = map.height[this.difficulty - 1];
      }
      if (Array.isArray(map.mineCount)) {
        map.mineCount = map.mineCount[this.difficulty - 1];
      }
      if (Array.isArray(map.mineDensity)) {
        map.mineDensity = map.mineDensity[this.difficulty - 1];
      }
      console.log(map);
      this.currentTheme = this.THEME_COLORS[map.theme];
      //document.querySelector(".NWJp1d").style.backgroundColor = this.currentTheme[6];
      console.log(map.name);
      this.Aa = new Rectangle(map.width, map.height);
      if (map.mineDensity > 0) {
        this.totalMineCount = Math.round(
          map.mineDensity * (map.width * map.height),
        );
      } else {
        this.totalMineCount = map.mineCount;
      }
      this.nine = map.nine;
      this.ten = map.ten;
      this.eleven = map.eleven;
    }
  }
  createAdventureMap() {
    // create road
    // a.startedGame = true;

    const createLevelPortal = (x) => {
      level++;
      let y = Math.floor(this.Aa.height / 2) - (x % 12 === 0 ? 3 : -3);
      let thisLevel = Math.max(this.adventure.lastLevel, 1);
      this.oa[x][y].cellDug = level < thisLevel;
      this.oa[x][y].blink = level === thisLevel;
      this.oa[x][y].mgd = 0;
      this.oa[x][y]._isClickable = level === thisLevel;
      if (level < thisLevel) {
        this.oa[x][y].mineCount = 1;
        this.oa[x][y].value = Math.floor(x / 6);
      }
      let neighbors = this.getRealCellNeighbors(new Point(x, y));
      neighbors.forEach((pos) => (this.oa[pos.x][pos.y].cellDug = true));
      if (x % 12 === 0) {
        this.oa[x][y + 2].cellDug = true;
        this.oa[x][y + 2].isRoad = true;
      } else {
        this.oa[x][y - 2].cellDug = true;
        this.oa[x][y - 2].isRoad = true;
      }
    };

    let level = 0;
    for (let x = 0; x < this.Aa.width; x++) {
      let cell = this.oa[x][Math.floor(this.Aa.height / 2)];
      if (x > 3 && x % 6 === 0 && Math.floor(x / 6) <= 8) {
        createLevelPortal(x);
      }
      cell.cellDug = true;
      cell.isRoad = true;
    }
    createLevelPortal(6 * 13);
  }
}

window.game = new Game();
