import { useState, useEffect } from 'react';

interface DetailType {
  id: number;
  detail: string;
  name: string;
}

const App = () => {
  const [details, setDetails] = useState<DetailType[]>([]);
  const [formData, setFormData] = useState({ user: '', quote: '' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = () => {
    fetch('http://localhost:8000/wel/')
      .then(response => {
        if (!response.ok) throw new Error('Network response was not ok');
        return response.json();
      })
      .then(data => setDetails(data))
      .catch(err => console.error('Fetch error:', err));
  };

  const renderSwitch = (param: number) => {
    switch (param + 1) {
      case 1: return 'primary';
      case 2: return 'secondary';
      case 3: return 'success';
      case 4: return 'danger';
      case 5: return 'warning';
      case 6: return 'info';
      default: return 'yellow';
    }
  };

  const handleInput = (e: any) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = (e: any) => {
    e.preventDefault();
    
    fetch('http://localhost:8000/wel/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: formData.user,
        detail: formData.quote
      })
    })
    .then(response => {
      if (!response.ok) throw new Error('Submission failed');
      setFormData({ user: '', quote: '' });
      fetchData();
    })
    .catch(err => console.error('Submit error:', err));
  };

  return (
    <div className="container jumbotron">
      <form onSubmit={handleSubmit}>
        <div className="input-group mb-3">
          <div className="input-group-prepend">
            <span className="input-group-text" id="basic-addon1">
              Author
            </span>
          </div>
          <input
            type="text"
            className="form-control"
            placeholder="Name of the Poet/Author"
            aria-label="Username"
            value={formData.user}
            name="user"
            onChange={handleInput}
          />
        </div>

        <div className="input-group mb-3">
          <div className="input-group-prepend">
            <span className="input-group-text">
              Your Quote
            </span>
          </div>
          <textarea
            className="form-control"
            aria-label="With textarea"
            placeholder="Tell us what you think of ....."
            value={formData.quote}
            name="quote"
            onChange={handleInput}
          />
        </div>

        <button type="submit" className="btn btn-primary mb-5">
          Submit
        </button>
      </form>

      <hr style={{
        color: "#000000",
        backgroundColor: "#000000",
        height: 0.5,
        borderColor: "#000000",
      }} />

      {details.map((detail, id) => (
        <div key={id}>
          <div className="card shadow-lg">
            <div className={`bg-${renderSwitch(id % 6)} card-header`}>
              Quote {id + 1}
            </div>
            <div className="card-body">
              <blockquote className={`text-${renderSwitch(id % 6)} blockquote mb-0`}>
                <h1>{detail.detail}</h1>
                <footer className="blockquote-footer">
                  <cite title="Source Title">{detail.name}</cite>
                </footer>
              </blockquote>
            </div>
          </div>
          <span className="border border-primary"></span>
        </div>
      ))}
    </div>
  );
};

export default App;