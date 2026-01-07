import React from 'react';
import { BrowserRouter as Router, Route, Switch, Redirect } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './components/Login';
import Register from './components/Register';
import BookList from './components/BookList';
import UserBooks from './components/UserBooks';
import AdminPanel from './components/AdminPanel';
import './App.css';

function App() {
  const isAuthenticated = localStorage.getItem('token');

  const PrivateRoute = ({ component: Component, ...rest }) => (
    <Route
      {...rest}
      render={(props) =>
        isAuthenticated ? (
          <Component {...props} />
        ) : (
          <Redirect to="/login" />
        )
      }
    />
  );

  return (
    <Router>
      <div className="App">
        <Navbar />
        <Switch>
          <Route exact path="/" component={BookList} />
          <Route path="/login" component={Login} />
          <Route path="/register" component={Register} />
          <PrivateRoute path="/my-books" component={UserBooks} />
          <PrivateRoute path="/admin" component={AdminPanel} />
          <Route path="*" render={() => <Redirect to="/" />} />
        </Switch>
      </div>
    </Router>
  );
}

export default App;