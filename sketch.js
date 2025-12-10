let xPos;
let yPos;
let speed = 5;
let numCollected = 0;
let deaths = 0;

//
let level = 1;
let respawn;
//level management
let lvlData;
let isLvlLoaded = false;

let walls = [];
let enemies = [];
let coins = [];
let goals = [];

function setup() {
  createCanvas(920, 620);

  LoadLevel(level);  
}

function draw() {
  Update(); //updates the logic of the game (mvmt and speed)

  background(180, 181, 254);

  if (isLvlLoaded) {
    for (let GOAL of goals) {
      GOAL.Draw();
    }
    DrawHero();    
    for (let COIN of coins) {
      COIN.Draw();
    }
    for (let ENEMY of enemies) {
      ENEMY.Draw();
    }
    for (let wall of walls) {
      wall.Draw();
    }
    DrawScore();
  }
}

async function LoadLevel(LVLNUM) {
  lvlData = await loadJSON("lvl" + str(LVLNUM) + ".json", LevelLoaded);
}

function LevelLoaded() {
  isLvlLoaded = true;
  xPos = lvlData.player.x;
  yPos = lvlData.player.y;

  for (let i = 0; i < lvlData.walls.length; i++) {
    append(walls, 
           new Wall(lvlData.walls[i].x1, 
                    lvlData.walls[i].y1, 
                    lvlData.walls[i].x2, 
                    lvlData.walls[i].y2));
  }
  for (let i = 0; i < lvlData.enemies.length; i++) {
    append(enemies, 
           new Enemy(lvlData.enemies[i].x, 
                    lvlData.enemies[i].y, 
                    lvlData.enemies[i].goalX, 
                    lvlData.enemies[i].goalY));
  }
  for (let i = 0; i < lvlData.coins.length; i++) {
    append(coins, 
           new Coin(lvlData.coins[i].x, 
                    lvlData.coins[i].y,));
  }
  for (let i = 0; i < lvlData.goals.length; i++) {
    append(goals, 
           new Goal(lvlData.goals[i].x, 
                    lvlData.goals[i].y,
                    lvlData.goals[i].w,
                    lvlData.goals[i].h, 
                    lvlData.goals[i].end));
  }
  respawn = goals[0].respawn;
}

function DrawScore() {
  push();
  fill("black");
  rect(0, 0, 920, 50);
  fill("white");
  textSize(36);
  text("Level: " + level, 10, 40);
  text("Coins: " + numCollected + " / " + coins.length, 350, 40);
  text("Deaths: " + deaths, 700, 40);
  pop();
}

function DrawHero(){
    push()
    fill("red");
    rect(xPos, yPos, 24, 24);
    pop()
}

function Update() {
  if (keyIsDown(UP_ARROW) || keyIsDown(87)) {
    yPos -= speed;
  }
  if (keyIsDown(DOWN_ARROW) || keyIsDown(83)) {
    yPos += speed;
  }
  if (keyIsDown(LEFT_ARROW) || keyIsDown(65)) {
    xPos -= speed;
  }
  if (keyIsDown(RIGHT_ARROW) || keyIsDown(68)) {
    xPos += speed;
  }

  //
  for (let GOAL of goals) {
    GOAL.Enter();
  }

  for (let WALL of walls) {
    WALL.Collision();
  }

  for (let COIN of coins) {
    COIN.Collision();
  }

  for (let ENEMY of enemies) {
    ENEMY.Move();
    ENEMY.Collision();
  }
}

//
function Reset() {
  numCollected = 0;
  deaths = 0;
  walls = [];
  enemies = [];
  coins = [];
  goals = [];
  isLvlLoaded = false;
}

class Wall {
  constructor(STARTX, STARTY, ENDX, ENDY) {
    this.s = new Point(STARTX, STARTY); //starting pt
    this.e = new Point(ENDX, ENDY); // ending pt
  }

  Collision() {
    let horizontal = this.s.y == this.e.y;
    let insideV = this.s.y >= yPos && this.s.y <= yPos + 24;
    let insideH = this.s.x >= xPos && this.s.x <= xPos + 24;

    let inLeft = this.s.x <= xPos + 24 && this.e.x >= xPos;
    let inRight = this.s.x >= xPos && this.e.x <= xPos + 24;

    let inTop = this.s.y <= yPos + 24 && this.e.y >= yPos;
    let inBottom = this.s.y >= yPos && this.e.y <= yPos + 24;

    if (insideV && horizontal && (inLeft || inRight)) {
      if (keyIsDown(UP_ARROW) || keyIsDown(87)) {
        yPos += speed;
      } else if (keyIsDown(DOWN_ARROW) || keyIsDown(83)) {
        yPos -= speed;
      }
    } else if (insideH && !horizontal && (inTop || inBottom)) {
      if (keyIsDown(LEFT_ARROW) || keyIsDown(65)) {
        xPos += speed;
      } else if (keyIsDown(RIGHT_ARROW) || keyIsDown(68)) {
        xPos -= speed;
      }
    }
  }

  Draw() {
    push();
    strokeWeight(6);
    line(this.s.x, this.s.y, this.e.x, this.e.y);
    pop()
  }
}

class Point {
  constructor(X, Y) {
    this.x = X;
    this.y = Y;
  }
}

class Enemy {
  constructor(X, Y, GOALX, GOALY) {
    this.pos = new Point(X, Y);
    this.start = new Point(X, Y);
    this.goal = new Point(GOALX, GOALY);
    this.interval = 90;
    this.xStep = (X - GOALX) / this.interval;
    this.yStep = (Y - GOALY) / this.interval;
    this.step = 0;
  }

  Collision() {
    let heroC = new Point(xPos + 12, yPos + 12);
    let xDist = (heroC.x - this.pos.x) * (heroC.x - this.pos.x);
    let yDist = (heroC.y - this.pos.y) * (heroC.y - this.pos.y);
    let dist = Math.sqrt(xDist + yDist);

    if (dist < 20) {
      //
      xPos = respawn.x;
      yPos = respawn.y;
      deaths++;
    }
  }

  Move() {
    if (this.step < this.interval) {
      this.pos.x = this.pos.x - this.xStep;
      this.pos.y = this.pos.y - this.yStep;
      this.step++;
    } else if (this.step < 2 * this.interval) {
      this.pos.x = this.pos.x + this.xStep;
      this.pos.y = this.pos.y + this.yStep;
      this.step++;
    } else {
      this.step = 0;
    }
  }

  Draw() {
    push();
    fill("blue");
    circle(this.pos.x, this.pos.y, 20);
    pop();
  }
}

class Coin {
  constructor(X, Y) {
    this.pos = new Point(X, Y);
    this.collected = false;
  }

  Collision() {
    let heroC = new Point(xPos + 12, yPos + 12);
    let xDist = (heroC.x - this.pos.x) * (heroC.x - this.pos.x);
    let yDist = (heroC.y - this.pos.y) * (heroC.y - this.pos.y);
    let dist = Math.sqrt(xDist + yDist);

    if (dist < 20) {
      if (!this.collected) {
        numCollected++;
      }
      this.collected = true;
    }
  }

  Draw() {
    if (!this.collected) {
      push();
      fill("yellow");
      circle(this.pos.x, this.pos.y, 10);
      pop();
    }
  }
}

class Goal {
  //
  constructor(X, Y, W, H, END) {
    this.pos = new Point(X, Y);
    this.w = W;
    this.h = H;

    this.visited = false;
    this.drawColor = "lime";
    this.respawn = new Point(X+W/2, Y+H/2);
    //
    this.end = END;
  }

  //
  Enter() {
    let isLeft = xPos > this.pos.x;
    let isRight = xPos + 24 < this.pos.x + this.w;
    let isTop = yPos > this.pos.y;
    let isBot = yPos + 24 < this.pos.y + this.h;

    if (isLeft && isRight && isTop && isBot) {
      this.drawColor = "green";
      respawn = this.respawn;
      if (this.end && numCollected >= coins.length) {
        Reset();
        level++
        LoadLevel(level);  
      }
    }
  }

  Draw() {
    push();
    fill(this.drawColor);
    rect(this.pos.x, this.pos.y, this.w, this.h);
    pop();
  }
}
