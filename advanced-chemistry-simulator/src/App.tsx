import { Provider } from 'react-redux';
import { store } from './store';
import { Header } from './components/Header';
import Laboratory from './components/Laboratory';
import './styles.css';
import './App.css';

function App() {
  return (
    <Provider store={store}>
      <div className="app">
        <Header />
        <Laboratory />
      </div>
    </Provider>
  );
}

export default App;
