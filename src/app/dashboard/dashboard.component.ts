import { Component, ViewChild, ElementRef, AfterViewInit } from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { HttpService } from "../http.service";
import { ToastrService } from "ngx-toastr";
import { HttpClient } from "@angular/common/http";

@Component({
  selector: "app-dashboard",
  templateUrl: "./dashboard.component.html",
  styleUrls: ["./dashboard.component.css"],
})
export class DashboardComponent implements AfterViewInit {
  @ViewChild("mapCanvas", { static: true }) mapCanvas!: ElementRef<HTMLCanvasElement>;
  private ctx!: CanvasRenderingContext2D;
  private image = new Image();
  ShowModal = false;
  MapForm: FormGroup;
  robotX = 0;
  robotY = 0;
  robotSize = 20;
  origin = { x: 173.7425, y: -32.4082, theta: 0 };
  resolution = 0.1275;
  imgWidth = 0;
  imgHeight = 0;
  hoverImgX = 0;
  hoverImgY = 0;
  hoverWorldX = 0;
  hoverWorldY = 0;
  robotAngle = 0;
  pathIndex = 0;
  speed = 0.05;
  private imageOffsetX = 0;
  private imageOffsetY = 0;
  private imageScale = 1;
  robotPath = [{ x: 2.6, y: 6.3, theta: 0 }];
  isRobotHovered = false;
  batteryLevel = 0;
  latestPose = { x: 0, y: 0, theta: 0, battery: 0 };

  constructor(private ApiData: HttpService, private http: HttpClient, private toastr: ToastrService) {
    this.MapForm = new FormGroup({
      map: new FormControl("", [Validators.required]),
    });
  }

  ngOnInit(): void {}

  ngAfterViewInit() {
    const canvas = this.mapCanvas.nativeElement;

    this.ctx = canvas.getContext("2d")!;
    this.resizeCanvas();

    this.image.src = "../../assets/map/Apollo.png";
    this.image.onload = () => {
      this.drawMap();
      this.startLiveStream();
      this.animateRobot();
    };

    canvas.addEventListener("mousemove", this.handleMouseMove.bind(this));

    window.addEventListener("resize", () => {
      this.resizeCanvas();
      this.redraw();
    });
  }

  private resizeCanvas() {
    const canvas = this.mapCanvas.nativeElement;
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    this.ctx.setTransform(1, 0, 0, 1, 0, 0); // reset
    this.ctx.scale(dpr, dpr); // scale correctly
  }

  private eventSource: EventSource | null = null;

  startLiveStream() {
    this.eventSource = this.ApiData.startLiveStream("live-robo-pose");

    this.eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);

      this.latestPose.x = Number(data.pos.x);
      this.latestPose.y = Number(data.pos.y);
      this.latestPose.theta = Number(data.pos.theta);
      this.batteryLevel = Number(data.batteryInfo);
    };

    this.eventSource.onerror = (err) => {
      console.error("SSE Error:", err);
      this.toastr.error("Live stream connection lost!", "Error");
    };
  }

  animateRobot() {
    const target = this.convertWorldToImageCoords({
      x: this.latestPose.x,
      y: this.latestPose.y,
    });

    // Smooth animation (lerp)
    this.robotX += (target.x - this.robotX) * 0.15; // smooth 60fps movement
    this.robotY += (target.y - this.robotY) * 0.15;

    // Convert ROS CCW -> Canvas CW
    const cwAngle = ((-this.latestPose.theta % 360) + 360) % 360;

    // Smooth clockwise rotation
    this.robotAngle = this.lerpAngle(this.robotAngle, cwAngle, 0.2);

    this.redraw();

    requestAnimationFrame(() => this.animateRobot());
  }

  generatePath() {
    this.robotPath = [];
    for (let x = 4.1; x <= 69.4; x += 0.1) {
      this.robotPath.push({ x, y: 16.5, theta: 0 });
    }
    for (let y = 16.5; y <= 23.3; y += 0.1) {
      this.robotPath.push({ x: 69.4, y, theta: 270 });
    }
    for (let x = 69.4; x <= 159.2; x += 0.1) {
      this.robotPath.push({ x, y: 23.3, theta: 0 });
    }
    if (this.robotPath.length > 0) {
      const initialPos = this.convertWorldToImageCoords(this.robotPath[0]);
      this.robotX = initialPos.x;
      this.robotY = initialPos.y;
    }
  }

  private drawMap() {
    const canvas = this.mapCanvas.nativeElement;
    const ctx = this.ctx;

    const canvasW = canvas.width / (window.devicePixelRatio || 1);
    const canvasH = canvas.height / (window.devicePixelRatio || 1);

    const imgW = this.image.width;
    const imgH = this.image.height;

    // scale to fit
    this.imageScale = Math.min(canvasW / imgW, canvasH / imgH);

    const newW = imgW * this.imageScale;
    const newH = imgH * this.imageScale;

    // center the image
    this.imageOffsetX = (canvasW - newW) / 2;
    this.imageOffsetY = (canvasH - newH) / 2;

    ctx.clearRect(0, 0, canvasW, canvasH);
    ctx.drawImage(this.image, this.imageOffsetX, this.imageOffsetY, newW, newH);

    this.imgWidth = newW;
    this.imgHeight = newH;
  }

  private drawRobot() {
    const ctx = this.ctx;
    const x = this.robotX;
    const y = this.robotY;
    const size = this.robotSize;

    ctx.save();

    ctx.translate(x, y);
    ctx.rotate(((this.robotAngle - 90) * Math.PI) / 180);

    ctx.fillStyle = "#ffc0c0";
    ctx.beginPath();
    ctx.roundRect(-size / 2, -size / 2, size, size, 4);
    ctx.fill();

    ctx.lineWidth = 1;
    ctx.strokeStyle = "#da2127";
    ctx.stroke();

    // Draw the triangle at the front
    ctx.fillStyle = "#da2127";
    ctx.beginPath();
    ctx.moveTo(0, -size / 2 - 3);
    ctx.lineTo(-8, -size / 2 + 3);
    ctx.lineTo(8, -size / 2 + 3);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  drawUpcomingPath() {
    if (!this.robotPath.length) return;

    const ctx = this.ctx;

    ctx.save();
    ctx.strokeStyle = "green";
    ctx.lineWidth = 2;

    ctx.beginPath();

    // Get next 3 points
    for (let i = this.pathIndex; i <= this.pathIndex + 10000; i++) {
      if (!this.robotPath[i]) break;

      // Convert world → image
      const imgPos = this.convertWorldToImageCoords(this.robotPath[i]);

      if (i === this.pathIndex) {
        ctx.moveTo(imgPos.x, imgPos.y);
      } else {
        ctx.lineTo(imgPos.x, imgPos.y);
      }
    }

    ctx.stroke();
    ctx.restore();
  }

  handleMouseMove(event: MouseEvent) {
    const canvas = this.mapCanvas.nativeElement;
    const rect = canvas.getBoundingClientRect();

    const canvasX = event.clientX - rect.left;
    const canvasY = event.clientY - rect.top;

    // quickly guard: image might not be loaded yet
    if (!this.imgWidth || !this.imgHeight) return;

    // Check if mouse over the drawn image area on the canvas
    const imgLeft = this.imageOffsetX;
    const imgTop = this.imageOffsetY;
    const imgRight = imgLeft + this.imgWidth;
    const imgBottom = imgTop + this.imgHeight;

    if (canvasX < imgLeft || canvasX > imgRight || canvasY < imgTop || canvasY > imgBottom) {
      // outside the map image — still clear hover state
      this.hoverImgX = canvasX;
      this.hoverImgY = canvasY;
      this.isRobotHovered = false;
      this.redraw();
      return;
    }

    // Save raw canvas coords on hover for debug/visualization if needed
    this.hoverImgX = canvasX;
    this.hoverImgY = canvasY;

    const world = this.convertToWorldCoords(canvasX, canvasY);
    if (world) {
      this.hoverWorldX = world.x;
      this.hoverWorldY = world.y;
    }

    const hoverRadius = Math.max(this.robotSize * 0.6, 12);
    const dx = canvasX - this.robotX;
    const dy = canvasY - this.robotY;
    const distToRobot = Math.sqrt(dx * dx + dy * dy);

    this.isRobotHovered = distToRobot <= hoverRadius;

    this.redraw();
  }

  convertToWorldCoords(canvasImgX: number, canvasImgY: number): { x: number; y: number } | null {
    // canvasImgX / canvasImgY are coordinates relative to the canvas top-left (same space as robotX/robotY)
    const { x: originX, y: originY, theta } = this.origin;
    const resolution = this.resolution;

    // map canvas -> raw image pixel coords (unscaled, image coordinate system)
    const ix = (canvasImgX - this.imageOffsetX) / this.imageScale;
    const iy = (canvasImgY - this.imageOffsetY) / this.imageScale;

    // flip Y because image origin is top-left but our world origin is bottom-left in image-space
    const imageY = this.image.height - iy;

    // convert image pixels -> meters (world-like coordinates before rotation/origin)
    const xr = ix * resolution - originX;
    const yr = imageY * resolution - originY;

    // undo rotation (inverse of the forward rotation)
    const thetaRad = (theta * Math.PI) / 180;
    const wx = xr * Math.cos(thetaRad) + yr * Math.sin(thetaRad);
    const wy = -xr * Math.sin(thetaRad) + yr * Math.cos(thetaRad);

    return { x: Number(wx.toFixed(4)), y: Number(wy.toFixed(4)) };
  }

  convertWorldToImageCoords(world: { x: number; y: number }): { x: number; y: number } {
    const { x: originX, y: originY, theta } = this.origin;
    const resolution = this.resolution;

    // apply rotation (forward)
    const thetaRad = (theta * Math.PI) / 180;
    const xr = world.x * Math.cos(-thetaRad) + world.y * Math.sin(-thetaRad);
    const yr = -world.x * Math.sin(-thetaRad) + world.y * Math.cos(-thetaRad);

    // apply origin and convert meters -> image pixels
    let ix = (xr + originX) / resolution;
    let iy = (yr + originY) / resolution;

    // flip Y to image coordinate space (origin top-left)
    iy = this.image.height - iy;

    // scale to canvas and add offsets
    ix = ix * this.imageScale + this.imageOffsetX;
    iy = iy * this.imageScale + this.imageOffsetY;

    return { x: Number(ix), y: Number(iy) };
  }

  private drawBatteryPopup() {
    if (!this.isRobotHovered) return;

    const ctx = this.ctx;
    const x = this.robotX;
    const y = this.robotY - 10;

    const width = 50;
    const height = 34;

    const barPadding = 8;
    const barHeight = 10;
    const barWidth = width - barPadding * 2 - 6;

    const fillWidth = (barWidth * this.batteryLevel) / 100;

    let fillColor = "#4caf50"; // green
    if (this.batteryLevel <= 20) fillColor = "#e53935"; // red
    else if (this.batteryLevel <= 50) fillColor = "#fb8c00"; // orange/yellow

    ctx.save();

    // --- Battery bar outline ---
    const barX = x - width / 2 + barPadding;
    const barY = y - height + 10;

    ctx.strokeStyle = "#676767";
    ctx.lineWidth = 1;
    ctx.strokeRect(barX, barY, barWidth, barHeight);

    // --- Battery bar fill ---
    ctx.fillStyle = fillColor;
    ctx.fillRect(barX, barY, fillWidth, barHeight);

    // --- Battery cap ---
    ctx.fillStyle = "#676767";
    ctx.fillRect(barX + barWidth, barY + 2, 3, barHeight - 4);

    // --- Text percentage ---
    ctx.fillStyle = "#111";
    ctx.font = "bold 12px Inter";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(this.batteryLevel + "%", x, barY - 8);

    ctx.restore();
  }

  lerpAngle(a: number, b: number, t: number) {
    let diff = b - a;
    while (diff > 180) diff -= 360;
    while (diff < -180) diff += 360;
    return a + diff * t;
  }

  startPathMovement() {
    const animate = () => {
      const current = this.robotPath[this.pathIndex];
      const next = this.robotPath[this.pathIndex + 1];

      if (!next) {
        requestAnimationFrame(animate);
        return;
      }

      // MOVEMENT SECTION
      const dx = next.x - current.x;
      const dy = next.y - current.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      const dirX = dx / dist;
      const dirY = dy / dist;

      // Move forward
      current.x += dirX * this.speed;
      current.y += dirY * this.speed;

      // ROTATION SECTION
      current.theta = this.lerpAngle(current.theta, next.theta, 0.05);
      this.robotAngle = current.theta - 90;

      // Convert world → image
      const imgPos = this.convertWorldToImageCoords(current);
      this.robotX = imgPos.x;
      this.robotY = imgPos.y;

      // Check arrival
      if (dist < 0.1) {
        this.pathIndex++;
      }

      this.redraw();
      requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);
  }

  private redraw() {
    this.drawMap();
    this.drawUpcomingPath();
    this.drawRobot();
    this.drawBatteryPopup();
  }

  ngOnDestroy() {
    if (this.eventSource) {
      this.eventSource.close();
    }
  }
}
