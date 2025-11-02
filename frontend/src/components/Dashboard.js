import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { analyticsAPI, budgetsAPI, investmentsAPI } from '../services/api';
import { FaWallet, FaArrowUp, FaArrowDown, FaPiggyBank, FaExclamationTriangle } from 'react-icons/fa';
import { Line, Pie, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [categoryBreakdown, setCategoryBreakdown] = useState([]);
  const [monthlyTrends, setMonthlyTrends] = useState([]);
  const [budgetAlerts, setBudgetAlerts] = useState([]);
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const [summaryRes, categoryRes, trendsRes, alertsRes, portfolioRes] = await Promise.all([
        analyticsAPI.getSummary(),
        analyticsAPI.getCategoryBreakdown(),
        analyticsAPI.getMonthlyTrends({ months: 6 }),
        budgetsAPI.getAlerts(),
        investmentsAPI.getPortfolio(),
      ]);

      setSummary(summaryRes.data.summary);
      setCategoryBreakdown(categoryRes.data.breakdown);
      setMonthlyTrends(trendsRes.data.trends);
      setBudgetAlerts(alertsRes.data.alerts);
      setPortfolio(portfolioRes.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Chart data for category breakdown
  const categoryChartData = {
    labels: categoryBreakdown.slice(0, 8).map(item => item.category),
    datasets: [
      {
        label: 'Expenses by Category',
        data: categoryBreakdown.slice(0, 8).map(item => item.amount),
        backgroundColor: [
          '#667eea', '#764ba2', '#f59e0b', '#10b981',
          '#ef4444', '#3b82f6', '#ec4899', '#8b5cf6'
        ],
        borderWidth: 0,
      },
    ],
  };

  // Chart data for monthly trends
  const trendsChartData = {
    labels: monthlyTrends.map(item => `${item.month}/${item.year}`),
    datasets: [
      {
        label: 'Income',
        data: monthlyTrends.map(item => item.income),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.4,
      },
      {
        label: 'Expenses',
        data: monthlyTrends.map(item => item.expenses),
        borderColor: '#ef4444',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        tension: 0.4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'bottom',
      },
    },
  };

  if (loading) {
    return (
      <LoadingContainer>
        <Spinner />
        <LoadingText>Loading your financial dashboard...</LoadingText>
      </LoadingContainer>
    );
  }

  return (
    <DashboardContainer>
      <Header>
        <Title>Dashboard</Title>
        <Subtitle>Your Financial Overview</Subtitle>
      </Header>

      {/* Budget Alerts */}
      {budgetAlerts.length > 0 && (
        <AlertsSection>
          {budgetAlerts.map((alert, index) => (
            <Alert key={index} exceeded={alert.isExceeded}>
              <FaExclamationTriangle />
              <AlertText>
                <strong>{alert.category}</strong>: {formatCurrency(alert.spent)} / {formatCurrency(alert.limit)}
                ({alert.percentageSpent.toFixed(1)}%)
                {alert.isExceeded ? ' - Budget Exceeded!' : ' - Approaching Limit'}
              </AlertText>
            </Alert>
          ))}
        </AlertsSection>
      )}

      {/* Summary Cards */}
      <SummaryGrid>
        <SummaryCard color="#10b981">
          <CardIcon>
            <FaArrowUp />
          </CardIcon>
          <CardContent>
            <CardLabel>Total Income</CardLabel>
            <CardValue>{formatCurrency(summary?.income || 0)}</CardValue>
          </CardContent>
        </SummaryCard>

        <SummaryCard color="#ef4444">
          <CardIcon>
            <FaArrowDown />
          </CardIcon>
          <CardContent>
            <CardLabel>Total Expenses</CardLabel>
            <CardValue>{formatCurrency(summary?.expenses || 0)}</CardValue>
          </CardContent>
        </SummaryCard>

        <SummaryCard color="#667eea">
          <CardIcon>
            <FaWallet />
          </CardIcon>
          <CardContent>
            <CardLabel>Balance</CardLabel>
            <CardValue>{formatCurrency(summary?.balance || 0)}</CardValue>
          </CardContent>
        </SummaryCard>

        <SummaryCard color="#f59e0b">
          <CardIcon>
            <FaPiggyBank />
          </CardIcon>
          <CardContent>
            <CardLabel>Savings</CardLabel>
            <CardValue>{formatCurrency(summary?.savings || 0)}</CardValue>
          </CardContent>
        </SummaryCard>
      </SummaryGrid>

      {/* Charts Section */}
      <ChartsGrid>
        <ChartCard>
          <ChartTitle>Monthly Trends</ChartTitle>
          <ChartContainer>
            <Line data={trendsChartData} options={chartOptions} />
          </ChartContainer>
        </ChartCard>

        <ChartCard>
          <ChartTitle>Expense by Category</ChartTitle>
          <ChartContainer>
            <Pie data={categoryChartData} options={chartOptions} />
          </ChartContainer>
        </ChartCard>
      </ChartsGrid>

      {/* Investment Portfolio */}
      {portfolio && portfolio.totalValue > 0 && (
        <PortfolioSection>
          <SectionTitle>Investment Portfolio</SectionTitle>
          <PortfolioCard>
            <PortfolioValue>
              <Label>Total Portfolio Value</Label>
              <Value>{formatCurrency(portfolio.totalValue)}</Value>
            </PortfolioValue>
            <PortfolioBreakdown>
              {Object.entries(portfolio.portfolio).map(([type, data]) => (
                <PortfolioItem key={type}>
                  <ItemLabel>{type}</ItemLabel>
                  <ItemValue>{formatCurrency(data.currentValue)}</ItemValue>
                  <ItemReturns positive={data.returnsPercentage > 0}>
                    {data.returnsPercentage > 0 ? '+' : ''}{data.returnsPercentage.toFixed(2)}%
                  </ItemReturns>
                </PortfolioItem>
              ))}
            </PortfolioBreakdown>
          </PortfolioCard>
        </PortfolioSection>
      )}

      {/* Top Expenses */}
      <CategoryList>
        <SectionTitle>Top Spending Categories</SectionTitle>
        {categoryBreakdown.slice(0, 5).map((item, index) => (
          <CategoryItem key={index}>
            <CategoryName>{item.category}</CategoryName>
            <CategoryBar>
              <CategoryProgress width={item.percentage} />
            </CategoryBar>
            <CategoryAmount>
              {formatCurrency(item.amount)} ({item.percentage.toFixed(1)}%)
            </CategoryAmount>
          </CategoryItem>
        ))}
      </CategoryList>
    </DashboardContainer>
  );
};

// Styled Components
const DashboardContainer = styled.div`
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
`;

const Header = styled.div`
  margin-bottom: 32px;
`;

const Title = styled.h1`
  font-size: 32px;
  font-weight: 700;
  color: white;
  margin-bottom: 8px;
`;

const Subtitle = styled.p`
  font-size: 16px;
  color: rgba(255, 255, 255, 0.8);
`;

const LoadingContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 60vh;
`;

const Spinner = styled.div`
  border: 4px solid rgba(255, 255, 255, 0.3);
  border-top: 4px solid white;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  animation: spin 1s linear infinite;

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

const LoadingText = styled.p`
  margin-top: 16px;
  color: white;
  font-size: 16px;
`;

const AlertsSection = styled.div`
  margin-bottom: 24px;
`;

const Alert = styled.div`
  background: ${props => props.exceeded ? 'rgba(239, 68, 68, 0.9)' : 'rgba(245, 158, 11, 0.9)'};
  padding: 16px;
  border-radius: 12px;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 12px;
  color: white;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);

  svg {
    font-size: 20px;
  }
`;

const AlertText = styled.div`
  flex: 1;
  font-size: 14px;

  strong {
    text-transform: capitalize;
  }
`;

const SummaryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
`;

const SummaryCard = styled.div`
  background: rgba(255, 255, 255, 0.95);
  border-radius: 16px;
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 20px;
  box-shadow: 0 10px 15px rgba(0, 0, 0, 0.1);
  border-left: 4px solid ${props => props.color};
`;

const CardIcon = styled.div`
  font-size: 32px;
  color: ${props => props.theme?.color || '#667eea'};
  background: ${props => `${props.theme?.color || '#667eea'}20`};
  padding: 16px;
  border-radius: 12px;
`;

const CardContent = styled.div`
  flex: 1;
`;

const CardLabel = styled.div`
  font-size: 14px;
  color: #6b7280;
  margin-bottom: 8px;
`;

const CardValue = styled.div`
  font-size: 24px;
  font-weight: 700;
  color: #1f2937;
`;

const ChartsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 24px;
  margin-bottom: 32px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const ChartCard = styled.div`
  background: rgba(255, 255, 255, 0.95);
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 10px 15px rgba(0, 0, 0, 0.1);
`;

const ChartTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 20px;
`;

const ChartContainer = styled.div`
  height: 300px;
  position: relative;
`;

const PortfolioSection = styled.div`
  margin-bottom: 32px;
`;

const SectionTitle = styled.h2`
  font-size: 24px;
  font-weight: 700;
  color: white;
  margin-bottom: 16px;
`;

const PortfolioCard = styled.div`
  background: rgba(255, 255, 255, 0.95);
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 10px 15px rgba(0, 0, 0, 0.1);
`;

const PortfolioValue = styled.div`
  margin-bottom: 24px;
  padding-bottom: 24px;
  border-bottom: 2px solid #e5e7eb;
`;

const Label = styled.div`
  font-size: 14px;
  color: #6b7280;
  margin-bottom: 8px;
`;

const Value = styled.div`
  font-size: 32px;
  font-weight: 700;
  color: #1f2937;
`;

const PortfolioBreakdown = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
`;

const PortfolioItem = styled.div`
  padding: 16px;
  background: #f9fafb;
  border-radius: 12px;
`;

const ItemLabel = styled.div`
  font-size: 14px;
  color: #6b7280;
  text-transform: capitalize;
  margin-bottom: 8px;
`;

const ItemValue = styled.div`
  font-size: 20px;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 4px;
`;

const ItemReturns = styled.div`
  font-size: 14px;
  font-weight: 600;
  color: ${props => props.positive ? '#10b981' : '#ef4444'};
`;

const CategoryList = styled.div`
  background: rgba(255, 255, 255, 0.95);
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 10px 15px rgba(0, 0, 0, 0.1);
`;

const CategoryItem = styled.div`
  display: grid;
  grid-template-columns: 150px 1fr 150px;
  align-items: center;
  gap: 16px;
  padding: 12px 0;
  border-bottom: 1px solid #e5e7eb;

  &:last-child {
    border-bottom: none;
  }

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 8px;
  }
`;

const CategoryName = styled.div`
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
  text-transform: capitalize;
`;

const CategoryBar = styled.div`
  height: 8px;
  background: #e5e7eb;
  border-radius: 4px;
  overflow: hidden;
`;

const CategoryProgress = styled.div`
  height: 100%;
  width: ${props => props.width}%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 4px;
  transition: width 0.3s ease;
`;

const CategoryAmount = styled.div`
  font-size: 14px;
  font-weight: 600;
  color: #6b7280;
  text-align: right;

  @media (max-width: 768px) {
    text-align: left;
  }
`;

export default Dashboard;
