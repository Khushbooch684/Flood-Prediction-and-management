import React from 'react';
import { Box, Typography, Grid, Paper } from '@mui/material';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const RiskFactorsChart = ({ riskAssessment }) => {
  const { factors } = riskAssessment;
  
  if (!factors || factors.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 3 }}>
        <Typography variant="body1" color="text.secondary">
          No risk factors to display.
        </Typography>
      </Box>
    );
  }

  // Prepare data for the chart
  const impactValues = {
    'Very High': 4,
    'High': 3,
    'Medium': 2,
    'Low': 1
  };

  const chartData = {
    labels: factors.map(f => f.factor),
    datasets: [
      {
        label: 'Risk Impact',
        data: factors.map(f => impactValues[f.impact] || 0),
        backgroundColor: factors.map(f => {
          switch (f.impact) {
            case 'Very High': return 'rgba(255, 99, 132, 0.8)';
            case 'High': return 'rgba(255, 159, 64, 0.8)';
            case 'Medium': return 'rgba(255, 205, 86, 0.8)';
            case 'Low': return 'rgba(75, 192, 192, 0.8)';
            default: return 'rgba(201, 203, 207, 0.8)';
          }
        }),
        borderColor: factors.map(f => {
          switch (f.impact) {
            case 'Very High': return 'rgb(255, 99, 132)';
            case 'High': return 'rgb(255, 159, 64)';
            case 'Medium': return 'rgb(255, 205, 86)';
            case 'Low': return 'rgb(75, 192, 192)';
            default: return 'rgb(201, 203, 207)';
          }
        }),
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Risk Factors Impact Analysis',
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            const impact = ['', 'Low', 'Medium', 'High', 'Very High'][context.raw];
            return `Impact: ${impact}`;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 5,
        ticks: {
          callback: function(value) {
            return ['', 'Low', 'Medium', 'High', 'Very High'][value];
          }
        }
      }
    }
  };

  return (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Box sx={{ height: 300 }}>
          <Bar data={chartData} options={options} />
        </Box>
      </Grid>
      
      <Grid item xs={12}>
        <Typography variant="h6" gutterBottom>
          Detailed Risk Factors
        </Typography>
        <Grid container spacing={2}>
          {factors.map((factor, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Paper 
                elevation={2} 
                sx={{ 
                  p: 2, 
                  borderLeft: '4px solid',
                  borderColor: 
                    factor.impact === 'Very High' ? 'error.main' :
                    factor.impact === 'High' ? 'warning.main' :
                    factor.impact === 'Medium' ? 'info.main' : 'success.main'
                }}
              >
                <Typography variant="subtitle1" fontWeight="bold">
                  {factor.factor}
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Impact: {factor.impact}
                </Typography>
                <Typography variant="body2">
                  Value: {typeof factor.value === 'number' ? factor.value.toFixed(1) : factor.value}
                  {factor.threshold && ` (Threshold: ${factor.threshold})`}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Grid>
    </Grid>
  );
};

export default RiskFactorsChart;
