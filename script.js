// Data training default
let trainingData = [
    { x1: 2, x2: 3, class: 'A' },
    { x1: 3, x2: 4, class: 'A' },
    { x1: 4, x2: 5, class: 'A' },
    { x1: 7, x2: 8, class: 'B' },
    { x1: 8, x2: 9, class: 'B' },
    { x1: 9, x2: 7, class: 'B' },
    { x1: 1, x2: 2, class: 'A' },
    { x1: 10, x2: 10, class: 'B' }
];

// Inisialisasi
document.addEventListener('DOMContentLoaded', function() {
    renderTrainingData();
});

// Render data training ke tabel
function renderTrainingData() {
    const tbody = document.getElementById('trainingBody');
    tbody.innerHTML = '';
    
    trainingData.forEach((data, index) => {
        const row = tbody.insertRow();
        row.innerHTML = `
            <td>${index + 1}</td>
            <td><input type="number" value="${data.x1}" step="0.1" onchange="updateTrainingData(${index}, 'x1', this.value)"></td>
            <td><input type="number" value="${data.x2}" step="0.1" onchange="updateTrainingData(${index}, 'x2', this.value)"></td>
            <td><input type="text" value="${data.class}" onchange="updateTrainingData(${index}, 'class', this.value)"></td>
            <td><button class="delete-btn" onclick="deleteTrainingData(${index})">Hapus</button></td>
        `;
    });
}

// Update data training
function updateTrainingData(index, field, value) {
    if (field === 'x1' || field === 'x2') {
        trainingData[index][field] = parseFloat(value);
    } else {
        trainingData[index][field] = value;
    }
}

// Tambah data training
function addTrainingData() {
    trainingData.push({ x1: 0, x2: 0, class: 'A' });
    renderTrainingData();
}

// Hapus data training
function deleteTrainingData(index) {
    trainingData.splice(index, 1);
    renderTrainingData();
}

// Reset data training
function resetTrainingData() {
    trainingData = [
        { x1: 2, x2: 3, class: 'A' },
        { x1: 3, x2: 4, class: 'A' },
        { x1: 4, x2: 5, class: 'A' },
        { x1: 7, x2: 8, class: 'B' },
        { x1: 8, x2: 9, class: 'B' },
        { x1: 9, x2: 7, class: 'B' },
        { x1: 1, x2: 2, class: 'A' },
        { x1: 10, x2: 10, class: 'B' }
    ];
    renderTrainingData();
}

// Hitung jarak Euclidean
function euclideanDistance(x1, y1, x2, y2) {
    return Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
}

// Fungsi utama KNN
function calculateKNN() {
    const testX1 = parseFloat(document.getElementById('testX1').value);
    const testX2 = parseFloat(document.getElementById('testX2').value);
    const k = parseInt(document.getElementById('kValue').value);
    
    if (k > trainingData.length) {
        alert('Nilai K tidak boleh lebih besar dari jumlah data training!');
        return;
    }
    
    // Hitung jarak untuk setiap data training
    const distances = trainingData.map((data, index) => {
        const dist = euclideanDistance(testX1, testX2, data.x1, data.x2);
        return {
            index: index + 1,
            x1: data.x1,
            x2: data.x2,
            class: data.class,
            distance: dist
        };
    });
    
    // Urutkan berdasarkan jarak
    distances.sort((a, b) => a.distance - b.distance);
    
    // Ambil K tetangga terdekat
    const kNearest = distances.slice(0, k);
    
    // Hitung voting kelas
    const classVotes = {};
    kNearest.forEach(neighbor => {
        classVotes[neighbor.class] = (classVotes[neighbor.class] || 0) + 1;
    });
    
    // Tentukan kelas dengan voting terbanyak
    let predictedClass = '';
    let maxVotes = 0;
    for (const [className, votes] of Object.entries(classVotes)) {
        if (votes > maxVotes) {
            maxVotes = votes;
            predictedClass = className;
        }
    }
    
    // Tampilkan hasil step by step
    displayResults(testX1, testX2, k, distances, kNearest, classVotes, predictedClass);
    
    // Visualisasi
    visualizeKNN(testX1, testX2, kNearest);
}

// Tampilkan hasil perhitungan step by step
function displayResults(testX1, testX2, k, distances, kNearest, classVotes, predictedClass) {
    const container = document.getElementById('stepsContainer');
    container.innerHTML = '';
    
    // Step 1: Data Testing
    const step1 = document.createElement('div');
    step1.className = 'step';
    step1.innerHTML = `
        <h3>Step 1: Data Testing</h3>
        <div class="step-content">
            <p>Data yang akan diklasifikasi:</p>
            <p><strong>X1 = ${testX1}, X2 = ${testX2}</strong></p>
            <p>Nilai K = <strong>${k}</strong></p>
        </div>
    `;
    container.appendChild(step1);
    
    // Step 2: Perhitungan Jarak
    const step2 = document.createElement('div');
    step2.className = 'step';
    let distanceHTML = `
        <h3>Step 2: Perhitungan Jarak Euclidean</h3>
        <div class="step-content">
            <p>Formula jarak Euclidean:</p>
            <div class="formula">
                d = √[(x2 - x1)² + (y2 - y1)²]
            </div>
            <p>Perhitungan jarak dari data testing ke setiap data training:</p>
    `;
    
    distances.forEach((d, idx) => {
        const calc1 = `(${d.x1} - ${testX1})² = ${Math.pow(d.x1 - testX1, 2).toFixed(4)}`;
        const calc2 = `(${d.x2} - ${testX2})² = ${Math.pow(d.x2 - testX2, 2).toFixed(4)}`;
        const sum = Math.pow(d.x1 - testX1, 2) + Math.pow(d.x2 - testX2, 2);
        
        distanceHTML += `
            <div class="formula">
                <strong>Data ${d.index}:</strong> (${d.x1}, ${d.x2}) - Kelas ${d.class}<br>
                d${d.index} = √[${calc1} + ${calc2}]<br>
                d${d.index} = √[${sum.toFixed(4)}]<br>
                d${d.index} = <strong>${d.distance.toFixed(4)}</strong>
            </div>
        `;
    });
    
    distanceHTML += `</div>`;
    step2.innerHTML = distanceHTML;
    container.appendChild(step2);
    
    // Step 3: Tabel Jarak Terurut
    const step3 = document.createElement('div');
    step3.className = 'step';
    let tableHTML = `
        <h3>Step 3: Pengurutan Jarak</h3>
        <div class="step-content">
            <p>Data training diurutkan berdasarkan jarak dari yang terdekat:</p>
            <table class="distance-table">
                <thead>
                    <tr>
                        <th>Ranking</th>
                        <th>Data</th>
                        <th>X1</th>
                        <th>X2</th>
                        <th>Kelas</th>
                        <th>Jarak</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    distances.forEach((d, idx) => {
        const highlight = idx < k ? 'style="background-color: #d4edda; font-weight: bold;"' : '';
        tableHTML += `
            <tr ${highlight}>
                <td>${idx + 1}</td>
                <td>Data ${d.index}</td>
                <td>${d.x1}</td>
                <td>${d.x2}</td>
                <td>${d.class}</td>
                <td>${d.distance.toFixed(4)}</td>
            </tr>
        `;
    });
    
    tableHTML += `
                </tbody>
            </table>
        </div>
    `;
    step3.innerHTML = tableHTML;
    container.appendChild(step3);
    
    // Step 4: K Tetangga Terdekat
    const step4 = document.createElement('div');
    step4.className = 'step';
    let nearestHTML = `
        <h3>Step 4: Pemilihan K Tetangga Terdekat</h3>
        <div class="step-content">
            <p>Dengan K = ${k}, maka ${k} tetangga terdekat adalah:</p>
            <table class="distance-table">
                <thead>
                    <tr>
                        <th>Ranking</th>
                        <th>Data</th>
                        <th>Koordinat</th>
                        <th>Kelas</th>
                        <th>Jarak</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    kNearest.forEach((d, idx) => {
        nearestHTML += `
            <tr>
                <td>${idx + 1}</td>
                <td>Data ${d.index}</td>
                <td>(${d.x1}, ${d.x2})</td>
                <td><strong>${d.class}</strong></td>
                <td>${d.distance.toFixed(4)}</td>
            </tr>
        `;
    });
    
    nearestHTML += `
                </tbody>
            </table>
        </div>
    `;
    step4.innerHTML = nearestHTML;
    container.appendChild(step4);
    
    // Step 5: Voting
    const step5 = document.createElement('div');
    step5.className = 'step';
    let votingHTML = `
        <h3>Step 5: Voting Kelas</h3>
        <div class="step-content">
            <p>Hitung jumlah kemunculan setiap kelas dari K tetangga terdekat:</p>
    `;
    
    for (const [className, votes] of Object.entries(classVotes)) {
        votingHTML += `<p><strong>Kelas ${className}:</strong> ${votes} vote(s)</p>`;
    }
    
    votingHTML += `</div>`;
    step5.innerHTML = votingHTML;
    container.appendChild(step5);
    
    // Step 6: Hasil Prediksi
    const step6 = document.createElement('div');
    step6.className = 'step';
    step6.innerHTML = `
        <h3>Step 6: Hasil Klasifikasi</h3>
        <div class="result-box">
            <h3>Data Testing (${testX1}, ${testX2}) diprediksi masuk ke:</h3>
            <h2 style="font-size: 2.5em; margin-top: 10px;">KELAS ${predictedClass}</h2>
            <p style="margin-top: 10px;">dengan ${classVotes[predictedClass]} vote dari ${k} tetangga terdekat</p>
        </div>
    `;
    container.appendChild(step6);
    
    // Tampilkan section hasil
    document.getElementById('results').style.display = 'block';
    document.getElementById('visualization').style.display = 'block';
    
    // Scroll ke hasil
    document.getElementById('results').scrollIntoView({ behavior: 'smooth' });
}

// Visualisasi KNN
function visualizeKNN(testX1, testX2, kNearest) {
    const canvas = document.getElementById('chart');
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    
    // Clear canvas
    ctx.clearRect(0, 0, width, height);
    
    // Cari nilai min dan max untuk scaling
    const allX = trainingData.map(d => d.x1).concat([testX1]);
    const allY = trainingData.map(d => d.x2).concat([testX2]);
    const minX = Math.min(...allX) - 1;
    const maxX = Math.max(...allX) + 1;
    const minY = Math.min(...allY) - 1;
    const maxY = Math.max(...allY) + 1;
    
    // Fungsi untuk konversi koordinat
    const scaleX = (x) => ((x - minX) / (maxX - minX)) * (width - 100) + 50;
    const scaleY = (y) => height - 50 - ((y - minY) / (maxY - minY)) * (height - 100);
    
    // Gambar grid
    ctx.strokeStyle = '#e9ecef';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 10; i++) {
        const x = 50 + (i * (width - 100) / 10);
        const y = 50 + (i * (height - 100) / 10);
        
        ctx.beginPath();
        ctx.moveTo(x, 50);
        ctx.lineTo(x, height - 50);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(50, y);
        ctx.lineTo(width - 50, y);
        ctx.stroke();
    }
    
    // Gambar axis
    ctx.strokeStyle = '#495057';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(50, height - 50);
    ctx.lineTo(width - 50, height - 50);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(50, 50);
    ctx.lineTo(50, height - 50);
    ctx.stroke();
    
    // Label axis
    ctx.fillStyle = '#495057';
    ctx.font = 'bold 14px Arial';
    ctx.fillText('X1', width - 30, height - 30);
    ctx.fillText('X2', 30, 40);
    
    // Gambar data training
    trainingData.forEach(data => {
        const x = scaleX(data.x1);
        const y = scaleY(data.x2);
        
        ctx.fillStyle = data.class === 'A' ? '#667eea' : '#f093fb';
        ctx.beginPath();
        ctx.arc(x, y, 8, 0, 2 * Math.PI);
        ctx.fill();
        
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        ctx.fillStyle = '#333';
        ctx.font = '12px Arial';
        ctx.fillText(data.class, x + 12, y + 5);
    });
    
    // Gambar garis ke K tetangga terdekat
    const testXScaled = scaleX(testX1);
    const testYScaled = scaleY(testX2);
    
    kNearest.forEach(neighbor => {
        const x = scaleX(neighbor.x1);
        const y = scaleY(neighbor.x2);
        
        ctx.strokeStyle = '#28a745';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(testXScaled, testYScaled);
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.setLineDash([]);
    });
    
    // Gambar data testing
    ctx.fillStyle = '#ffc107';
    ctx.beginPath();
    ctx.arc(testXScaled, testYScaled, 12, 0, 2 * Math.PI);
    ctx.fill();
    
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 3;
    ctx.stroke();
    
    ctx.fillStyle = '#333';
    ctx.font = 'bold 14px Arial';
    ctx.fillText('TEST', testXScaled + 15, testYScaled + 5);
    
    // Legend
    ctx.fillStyle = '#667eea';
    ctx.beginPath();
    ctx.arc(width - 150, 80, 8, 0, 2 * Math.PI);
    ctx.fill();
    ctx.fillStyle = '#333';
    ctx.font = '12px Arial';
    ctx.fillText('Kelas A', width - 130, 85);
    
    ctx.fillStyle = '#f093fb';
    ctx.beginPath();
    ctx.arc(width - 150, 110, 8, 0, 2 * Math.PI);
    ctx.fill();
    ctx.fillStyle = '#333';
    ctx.fillText('Kelas B', width - 130, 115);
    
    ctx.fillStyle = '#ffc107';
    ctx.beginPath();
    ctx.arc(width - 150, 140, 12, 0, 2 * Math.PI);
    ctx.fill();
    ctx.fillStyle = '#333';
    ctx.fillText('Data Testing', width - 130, 145);
}
