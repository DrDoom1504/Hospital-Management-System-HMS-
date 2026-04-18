// Sample data
const data = {
    departments: ["Cardiology", "Neurology", "Pediatrics", "Oncology", "Orthopedics"],
    patients: [45, 30, 25, 20, 50],
    doctors: [10, 8, 6, 5, 12]
};

// Patients by Department Bar Chart
const patientsChartCtx = document.getElementById("patientsChart").getContext("2d");
const patientsChart = new Chart(patientsChartCtx, {
    type: "bar",
    data: {
        labels: data.departments,
        datasets: [{
            label: "Patients",
            data: data.patients,
            backgroundColor: "rgba(54, 162, 235, 0.6)",
            borderColor: "rgba(54, 162, 235, 1)",
            borderWidth: 1
        }]
    },
    options: {
        responsive: true,
        scales: {
            y: {
                beginAtZero: true
            }
        },
        plugins: {
            legend: { display: true },
            title: { display: true, text: "Patients by Department" }
        }
    }
});

// Doctors by Department Pie Chart
const doctorsChartCtx = document.getElementById("doctorsChart").getContext("2d");
const doctorsChart = new Chart(doctorsChartCtx, {
    type: "pie",
    data: {
        labels: data.departments,
        datasets: [{
            label: "Doctors",
            data: data.doctors,
            backgroundColor: [
                "rgba(255, 99, 132, 0.6)",
                "rgba(54, 162, 235, 0.6)",
                "rgba(255, 206, 86, 0.6)",
                "rgba(75, 192, 192, 0.6)",
                "rgba(153, 102, 255, 0.6)"
            ],
            borderColor: [
                "rgba(255, 99, 132, 1)",
                "rgba(54, 162, 235, 1)",
                "rgba(255, 206, 86, 1)",
                "rgba(75, 192, 192, 1)",
                "rgba(153, 102, 255, 1)"
            ],
            borderWidth: 1
        }]
    },
    options: {
        responsive: true,
        plugins: {
            legend: { display: true, position: "right" },
            title: { display: true, text: "Doctors by Department" }
        }
    }
});
