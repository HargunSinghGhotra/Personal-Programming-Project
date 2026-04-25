export class SteamGauge {
  private gaugeEl: HTMLElement | null;
  private barEl: HTMLElement | null;
  private labelEl: HTMLElement | null;
  private pressure = 0;

  constructor() {
    this.gaugeEl = document.getElementById("steam-gauge");
    this.barEl = document.getElementById("steam-bar");
    this.labelEl = document.getElementById("steam-label");
  }

  show(): void {
    if (this.gaugeEl) {
      this.gaugeEl.style.display = "block";
    }
  }

  hide(): void {
    if (this.gaugeEl) {
      this.gaugeEl.style.display = "none";
    }
  }

  setPressure(value: number): void {
    this.pressure = Math.min(100, Math.max(0, value));
    if (this.barEl) {
      this.barEl.style.width = `${this.pressure}%`;
    }
    if (this.labelEl) {
      this.labelEl.textContent = `${Math.round(this.pressure)} PSI`;
    }
  }

  getPressure(): number {
    return this.pressure;
  }
}
