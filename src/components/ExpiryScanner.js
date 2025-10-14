// src/components/ExpiryScanner.js
import React, { useState, useRef, useEffect } from 'react';
// We no longer need Tesseract.js here!
import './Scanner.css';

function ExpiryScanner({ onScanComplete, onClose }) {
  const videoRef = useRef(null);
  const [ocrResult, setOcrResult] = useState('');
  const [processing, setProcessing] = useState(false);

  // The camera startup logic remains the same
  useEffect(() => {
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
        alert("Could not access the camera. Please ensure you've given permission.");
      }
    };
    startCamera();
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // --- THIS IS THE UPDATED FUNCTION ---
  const captureAndProcessImage = async () => {
    if (!videoRef.current) return;
    setProcessing(true);
    setOcrResult('Sending image to server...');

    // 1. Capture image on a canvas
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    canvas.getContext('2d').drawImage(videoRef.current, 0, 0);

    // 2. Convert canvas to an image blob and create FormData
    canvas.toBlob(async (blob) => {
      const formData = new FormData();
      formData.append('image', blob, 'expiry-scan.jpg');

      try {
        // 3. Send the image to our backend server
        const response = await fetch('http://localhost:8080/api/scan-expiry', {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          throw new Error('Server responded with an error.');
        }

        const result = await response.json();
        const text = result.text;
        
        // 4. Find the date in the text returned from the server
        const date = findDateInText(text);

        if (date) {
          setOcrResult(`Date found: ${date}`);
          onScanComplete(date);
          onClose();
        } else {
          setOcrResult('No date found in the scanned text. Please try again.');
        }
      } catch (error) {
        console.error('Failed to communicate with the server:', error);
        setOcrResult('Error: Could not connect to the server.');
      }

      setProcessing(false);
    }, 'image/jpeg');
  };
  
  // The date parsing function remains the same
  const findDateInText = (text) => {
    let match = text.match(/(\d{4})[-/](\d{2})[-/](\d{2})/);
    if (match) return `${match[1]}-${match[2]}-${match[3]}`;

    match = text.match(/(\d{2})\/(\d{2})\/(\d{4})/);
    if (match) return `${match[3]}-${match[1]}-${match[2]}`;
    
    match = text.match(/(\d{1,2})\s+(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)\s+(\d{4})/i);
    if (match) {
      const months = {JAN: '01', FEB: '02', MAR: '03', APR: '04', MAY: '05', JUN: '06', JUL: '07', AUG: '08', SEP: '09', OCT: '10', NOV: '11', DEC: '12'};
      const day = match[1].padStart(2, '0');
      const month = months[match[2].toUpperCase()];
      const year = match[3];
      return `${year}-${month}-${day}`;
    }
    return null;
  };

  // The JSX for the component remains the same
  return (
    <div className="modal-overlay">
      <div className="scanner-modal">
        <h3>Scan Expiry Date</h3>
        <p>Point your camera at the expiry date label.</p>
        <div className="video-container">
          <video ref={videoRef} autoPlay playsInline muted />
          <div className="scan-box"></div>
        </div>
        <button onClick={captureAndProcessImage} disabled={processing}>
          {processing ? 'Processing...' : 'Capture'}
        </button>
        <button onClick={onClose} className="cancel-btn">Cancel</button>
        <p className="ocr-result">{ocrResult}</p>
      </div>
    </div>
  );
}

export default ExpiryScanner;