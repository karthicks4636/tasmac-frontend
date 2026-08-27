// exportToImage.js
import html2canvas from 'html2canvas';

export const handleDivToImage = (fileName, parentElementRef) => {
    if (parentElementRef.current) {
      const parentElement = parentElementRef.current;
      const scaleFactor = 1; // Adjust as needed
      const originalWidth = parentElement.offsetWidth;
      const originalHeight = parentElement.offsetHeight;
  
      // Increase the width of the parent element
      parentElement.style.width = `${originalWidth * scaleFactor}px`;
  
      // Delay before capturing the image (in milliseconds)
      const captureDelay = 1000; // Adjust as needed
  
      setTimeout(() => {
        html2canvas(parentElement, { scale: scaleFactor }).then(canvas => {
          const base64Image = canvas.toDataURL("image/png");
          const link = document.createElement('a');
          link.href = base64Image;
          link.download = `Chart_${fileName}.png`;
          link.click();
  
          // Restore the original width of the parent element
          parentElement.style.width = `${originalWidth}px`;
        });
      }, captureDelay);
    }
  };