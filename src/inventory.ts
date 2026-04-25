export class InventorySystem {
  private items: string[] = [];
  private listEl: HTMLElement | null;
  private panelEl: HTMLElement | null;

  constructor() {
    this.listEl = document.getElementById("inventory-list");
    this.panelEl = document.getElementById("inventory-panel");
  }

  addItem(name: string): void {
    this.items.push(name);
    this.updateUI();
  }

  getItems(): string[] {
    return [...this.items];
  }

  hasItem(name: string): boolean {
    return this.items.includes(name);
  }

  private updateUI(): void {
    if (!this.listEl || !this.panelEl) return;
    this.panelEl.style.display = "block";
    this.listEl.innerHTML = "";
    for (const item of this.items) {
      const li = document.createElement("li");
      li.textContent = `• ${item}`;
      this.listEl.appendChild(li);
    }
  }
}
