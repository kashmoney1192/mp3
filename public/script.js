let selectedFile = null;
let currentDownloadId = null;

const videoInput = document.getElementById('videoInput');
const addBtn = document.getElementById('addBtn');
const fileInfo = document.getElementById('fileInfo');
const fileName = document.getElementById('fileName');
const convertBtn = document.getElementById('convertBtn');
const processing = document.getElementById('processing');
const success = document.getElementById('success');
const error = document.getElementById('error');
const errorMsg = document.getElementById('errorMsg');
const downloadBtn = document.getElementById('downloadBtn');
const successFilename = document.getElementById('successFilename');

// Handle file selection
videoInput.addEventListener('change', (e) => {
  selectedFile = e.target.files[0];
  if (selectedFile) {
    fileName.textContent = 'Selected: ' + selectedFile.name;
    addBtn.classList.add('hidden');
    fileInfo.classList.remove('hidden');
  }
});

// Handle convert button click
convertBtn.addEventListener('click', async () => {
  if (!selectedFile) {
    errorMsg.textContent = 'Please select a video file first.';
    error.classList.remove('hidden');
    return;
  }

  // Show processing state
  fileInfo.classList.add('hidden');
  processing.classList.remove('hidden');
  error.classList.add('hidden');
  success.classList.add('hidden');

  // Create form data
  const formData = new FormData();
  formData.append('video', selectedFile);

  try {
    const response = await fetch('/convert', {
      method: 'POST',
      body: formData
    });

    if (response.ok) {
      const data = await response.json();
      currentDownloadId = data.downloadId;

      // Show success message with filename
      processing.classList.add('hidden');
      success.classList.remove('hidden');
      successFilename.textContent = 'Ready: ' + data.filename;
    } else {
      const data = await response.json();
      throw new Error(data.error || 'Conversion failed');
    }
  } catch (err) {
    processing.classList.add('hidden');
    errorMsg.textContent = err.message;
    error.classList.remove('hidden');
  }
});

// Handle download button click
downloadBtn.addEventListener('click', () => {
  if (currentDownloadId) {
    // This will trigger the browser's "Save As" dialog
    window.location.href = '/download/' + currentDownloadId;
  }
});

// Reset form
function resetForm() {
  selectedFile = null;
  currentDownloadId = null;
  videoInput.value = '';
  addBtn.classList.remove('hidden');
  fileInfo.classList.add('hidden');
  processing.classList.add('hidden');
  success.classList.add('hidden');
  error.classList.add('hidden');
}

// Change file
function changeFile() {
  videoInput.click();
}
