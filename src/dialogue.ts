export class DialogueSystem {
  private el: HTMLElement | null;
  private timeout: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.el = document.getElementById("subtitle-box");
  }

  show(text: string, duration = 4000): void {
    if (!this.el) return;

    if (this.timeout) {
      clearTimeout(this.timeout);
    }

    this.el.textContent = text;
    this.el.style.display = "block";

    this.timeout = setTimeout(() => {
      if (this.el) {
        this.el.style.display = "none";
      }
      this.timeout = null;
    }, duration);
  }

  hide(): void {
    if (this.el) {
      this.el.style.display = "none";
    }
    if (this.timeout) {
      clearTimeout(this.timeout);
      this.timeout = null;
    }
  }
}
