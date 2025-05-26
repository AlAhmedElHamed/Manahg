import React, {useState, useEffect, useCallback} from 'react';
import { Container, Row, Col, Table, Button, Badge, Form, InputGroup, Card, Dropdown } from 'react-bootstrap';
import { FaSearch, FaFilter, FaDownload, FaEllipsisV, FaPlus, FaTag, FaEnvelope } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const ContactsPage = () => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [contactsPerPage] = useState(10);

  
const paginate = useCallback((pageNumber) => {
    setCurrentPage(pageNumber);
  }, []);
  
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  useEffect(() => {
    // Simulate loading contacts data
    setTimeout(() => {
      const dummyContacts = [];
      for (let i = 1; i <= 25; i++) {
        dummyContacts.push({
          id: i,
          name: `Contact ${i}`,
          email: `contact${i}@example.com`,
          phone: `+1 ${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`,
          source: ['Website', 'Referral', 'Social Media'][Math.floor(Math.random() * 3)],
          tags: [
            ['Customer', 'Lead', 'Prospect'][Math.floor(Math.random() * 3)],
            ['Interested', 'Not Interested'][Math.floor(Math.random() * 2)]
          ].filter(() => Math.random() > 0.3),
          dateAdded: new Date(2025, 4, Math.floor(Math.random() * 12) + 1).toISOString(),
          lastActivity: new Date(2025, 4, Math.floor(Math.random() * 12) + 1).toISOString()
        });
      }
      setContacts(dummyContacts);
      setLoading(false);
    }, 1000);
  }, []);

  const filteredContacts = contacts.filter(contact => 
    contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contact.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contact.phone.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Get current contacts
  const indexOfLastContact = currentPage * contactsPerPage;
  const indexOfFirstContact = indexOfLastContact - contactsPerPage;
  const currentContacts = filteredContacts.slice(indexOfFirstContact, indexOfLastContact);

  // Change page
  

  return (
    <Container fluid className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="mb-0">Contacts</h1>
        <div>
          <Button variant="outline-primary" className="me-2">
            <FaDownload className="me-2" /> Export
          </Button>
          <Button variant="primary">
            <FaPlus className="me-2" /> Add Contact
          </Button>
        </div>
      </div>

      <Row className="mb-4">
        <Col md={6}>
          <InputGroup>
            <InputGroup.Text>
              <FaSearch />
            </InputGroup.Text>
            <Form.Control
              placeholder="Search by name, email, or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </InputGroup>
        </Col>
        <Col md={6} className="d-flex justify-content-end">
          <Button variant="outline-secondary">
            <FaFilter className="me-2" /> Filter
          </Button>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={3}>
          <Card className="text-center py-3">
            <h3>1,245</h3>
            <p className="text-muted mb-0">Total Contacts</p>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center py-3">
            <h3>856</h3>
            <p className="text-muted mb-0">Active Subscribers</p>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center py-3">
            <h3>324</h3>
            <p className="text-muted mb-0">New This Month</p>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center py-3">
            <h3>12.5%</h3>
            <p className="text-muted mb-0">Conversion Rate</p>
          </Card>
        </Col>
      </Row>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Loading contacts...</p>
        </div>
      ) : filteredContacts.length > 0 ? (
        <>
          <div className="table-responsive">
            <Table hover className="align-middle">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Source</th>
                  <th>Tags</th>
                  <th>Date Added</th>
                  <th>Last Activity</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentContacts.map((contact) => (
                  <tr key={contact.id}>
                    <td>{contact.name}</td>
                    <td>{contact.email}</td>
                    <td>{contact.phone}</td>
                    <td>{contact.source}</td>
                    <td>
                      {contact.tags.map((tag, index) => (
                        <Badge 
                          key={index} 
                          bg="light" 
                          text="dark" 
                          className="me-1 mb-1"
                          style={{ border: '1px solid #dee2e6' }}
                        >
                          <FaTag className="me-1" size="0.75em" /> {tag}
                        </Badge>
                      ))}
                    </td>
                    <td>{formatDate(contact.dateAdded)}</td>
                    <td>{formatDate(contact.lastActivity)}</td>
                    <td>
                      <Dropdown>
                        <Dropdown.Toggle variant="light" size="sm" id={`dropdown-${contact.id}`}>
                          <FaEllipsisV />
                        </Dropdown.Toggle>
                        <Dropdown.Menu>
                          <Dropdown.Item as={Link} to={`/contacts/${contact.id}`}>
                            View Details
                          </Dropdown.Item>
                          <Dropdown.Item as={Link} to={`/contacts/${contact.id}/edit`}>
                            Edit Contact
                          </Dropdown.Item>
                          <Dropdown.Item>
                            <FaEnvelope className="me-2" /> Send Email
                          </Dropdown.Item>
                          <Dropdown.Divider />
                          <Dropdown.Item className="text-danger">
                            Delete Contact
                          </Dropdown.Item>
                        </Dropdown.Menu>
                      </Dropdown>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
          
          {/* Pagination */}
          <div className="d-flex justify-content-center mt-4">
            <ul className="pagination">
              {Array.from({ length: Math.ceil(filteredContacts.length / contactsPerPage) }).map((_, index) => (
                <li key={index} className={`page-item ${currentPage === index + 1 ? 'active' : ''}`}>
                  <button onClick={() => paginate(index + 1)} className="page-link">
                    {index + 1}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </>
      ) : (
        <div className="text-center py-5">
          <div className="mb-4">
            <img 
              src="https://picsum.photos/150" 
              alt="No contacts" 
              style={{ opacity: 0.5 }}
            />
          </div>
          <h3>No contacts found</h3>
          <p className="text-muted">
            {searchTerm ? 
              `No contacts match "${searchTerm}". Try a different search term.` : 
              "You don't have any contacts yet. Add contacts to start building your audience."}
          </p>
          {!searchTerm && (
            <Button variant="primary">
              <FaPlus className="me-2" /> Add Contact
            </Button>
          )}
        </div>
      )}
    </Container>
  );
};

export default ContactsPage;
