export const loadWindow = (): CanvasRenderingContext2D | null => {
  const canvas = document.getElementById('drawingCanvas') as HTMLCanvasElement;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    console.log("NO CANVAS FOUND!!"); 
    return null;
  }
  return ctx;
}
