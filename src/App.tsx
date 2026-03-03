import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ConfigProvider, App as AntApp } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { ReconciliationProvider } from './context/ReconciliationContext';
import ListPage from './pages/List';
import DetailPage from './pages/Detail';

const antdTheme = {
  token: {
    colorPrimary: '#1677ff',
    borderRadius: 8,
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
  },
};

function App() {
  return (
    <ConfigProvider locale={zhCN} theme={antdTheme}>
      <AntApp>
        <ReconciliationProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<ListPage />} />
              <Route path="/detail/:taskId" element={<DetailPage />} />
            </Routes>
          </BrowserRouter>
        </ReconciliationProvider>
      </AntApp>
    </ConfigProvider>
  );
}

export default App;
