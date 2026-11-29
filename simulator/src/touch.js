function enableTouch(canvas) {
    const forward = (type) => (evt) => {
        const t = evt.changedTouches[0];
        canvas.dispatchEvent(new MouseEvent(type, {
            clientX: t.clientX,
            clientY: t.clientY,
            bubbles: true,
            button: 0
        }));
        evt.preventDefault();
    };

    canvas.addEventListener("touchstart", forward("mousedown"), { passive: false });
    canvas.addEventListener("touchmove", forward("mousemove"), { passive: false });
    canvas.addEventListener("touchend", forward("mouseup"), { passive: false });
    canvas.addEventListener("touchcancel", forward("mouseup"), { passive: false });
}