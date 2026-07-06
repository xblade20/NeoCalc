export class ScientificPanel {
    constructor(panelElement, toggleButton, angleButton) {
        this.panelElement = panelElement;
        this.toggleButton = toggleButton;
        this.angleButton = angleButton;
        this.collapsed = true;
        this.angleMode = "deg";

        this.render();
    }

    togglePanel() {
        this.collapsed = !this.collapsed;
        this.render();
    }

    setCollapsed(collapsed) {
        this.collapsed = collapsed;
        this.render();
    }

    toggleAngleMode() {
        this.angleMode = this.angleMode === "deg" ? "rad" : "deg";
        this.render();
    }

    getAngleMode() {
        return this.angleMode;
    }

    render() {
        this.panelElement.classList.toggle("collapsed", this.collapsed);
        this.toggleButton.setAttribute("aria-expanded", String(!this.collapsed));
        this.toggleButton.textContent = this.collapsed ? "Slide Scientific" : "Hide Tray";

        this.angleButton.textContent = this.angleMode.toUpperCase();
        this.angleButton.dataset.angleMode = this.angleMode;
    }
}