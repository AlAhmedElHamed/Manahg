import React, { useState, useEffect } from 'react';
import { 
  Card, CardHeader, CardContent, Typography, Button, 
  TextField, Grid, IconButton, Dialog, DialogTitle, 
  DialogContent, DialogActions, Chip, Divider,
  List, ListItem, ListItemText, ListItemSecondaryAction,
  FormControl, InputLabel, Select, MenuItem, Box
} from '@material-ui/core';
import { 
  Add as AddIcon, 
  Edit as EditIcon, 
  Delete as DeleteIcon,
  FileCopy as CopyIcon
} from '@material-ui/icons';
import axios from 'axios';
import { useSnackbar } from 'notistack';
import QuestionEditor from './QuestionEditor';
import './QuestionBankManager.css';

const QuestionBankManager = ({ courseId, onSelectQuestionBank }) => {
  const [questionBanks, setQuestionBanks] = useState([]);
  const [selectedBank, setSelectedBank] = useState(null);
  const [bankDialogOpen, setBankDialogOpen] = useState(false);
  const [questionDialogOpen, setQuestionDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [bankFormData, setBankFormData] = useState({
    name: '',
    description: '',
    category: '',
    difficulty: 'medium',
    tags: []
  });
  const [newTag, setNewTag] = useState('');
  const [loading, setLoading] = useState(false);
  const { enqueueSnackbar } = useSnackbar();

  // Fetch question banks for the course
  useEffect(() => {
    if (courseId) {
      fetchQuestionBanks();
    }
  }, [courseId]);

  const fetchQuestionBanks = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/courses/${courseId}/question-banks`);
      setQuestionBanks(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching question banks:', error);
      enqueueSnackbar('Failed to load question banks', { variant: 'error' });
      setLoading(false);
    }
  };

  const handleBankFormChange = (e) => {
    const { name, value } = e.target;
    setBankFormData({
      ...bankFormData,
      [name]: value
    });
  };

  const handleAddTag = () => {
    if (newTag.trim() && !bankFormData.tags.includes(newTag.trim())) {
      setBankFormData({
        ...bankFormData,
        tags: [...bankFormData.tags, newTag.trim()]
      });
      setNewTag('');
    }
  };

  const handleDeleteTag = (tagToDelete) => {
    setBankFormData({
      ...bankFormData,
      tags: bankFormData.tags.filter(tag => tag !== tagToDelete)
    });
  };

  const handleOpenBankDialog = (bank = null) => {
    if (bank) {
      // Edit mode
      setBankFormData({
        name: bank.name,
        description: bank.description,
        category: bank.category || '',
        difficulty: bank.difficulty || 'medium',
        tags: bank.tags || []
      });
      setIsEditing(true);
      setSelectedBank(bank);
    } else {
      // Create mode
      setBankFormData({
        name: '',
        description: '',
        category: '',
        difficulty: 'medium',
        tags: []
      });
      setIsEditing(false);
      setSelectedBank(null);
    }
    setBankDialogOpen(true);
  };

  const handleCloseBankDialog = () => {
    setBankDialogOpen(false);
    setBankFormData({
      name: '',
      description: '',
      category: '',
      difficulty: 'medium',
      tags: []
    });
    setNewTag('');
  };

  const handleSaveBank = async () => {
    try {
      setLoading(true);
      
      if (isEditing && selectedBank) {
        // Update existing bank
        await axios.put(`/api/question-banks/${selectedBank._id}`, bankFormData);
        enqueueSnackbar('Question bank updated successfully', { variant: 'success' });
      } else {
        // Create new bank
        await axios.post('/api/question-banks', {
          ...bankFormData,
          courseId
        });
        enqueueSnackbar('Question bank created successfully', { variant: 'success' });
      }
      
      handleCloseBankDialog();
      fetchQuestionBanks();
    } catch (error) {
      console.error('Error saving question bank:', error);
      enqueueSnackbar('Failed to save question bank', { variant: 'error' });
      setLoading(false);
    }
  };

  const handleDeleteBank = async (bankId) => {
    if (window.confirm('Are you sure you want to delete this question bank? This action cannot be undone.')) {
      try {
        setLoading(true);
        await axios.delete(`/api/question-banks/${bankId}`);
        enqueueSnackbar('Question bank deleted successfully', { variant: 'success' });
        fetchQuestionBanks();
      } catch (error) {
        console.error('Error deleting question bank:', error);
        enqueueSnackbar('Failed to delete question bank', { variant: 'error' });
        setLoading(false);
      }
    }
  };

  const handleSelectBank = (bank) => {
    setSelectedBank(bank);
    if (onSelectQuestionBank) {
      onSelectQuestionBank(bank);
    }
  };

  const handleOpenQuestionDialog = () => {
    setQuestionDialogOpen(true);
  };

  const handleCloseQuestionDialog = () => {
    setQuestionDialogOpen(false);
  };

  const handleSaveQuestion = async (questionData) => {
    try {
      setLoading(true);
      
      if (questionData._id) {
        // Update existing question
        await axios.put(`/api/question-banks/${selectedBank._id}/questions/${questionData._id}`, questionData);
        enqueueSnackbar('Question updated successfully', { variant: 'success' });
      } else {
        // Add new question
        await axios.post(`/api/question-banks/${selectedBank._id}/questions`, questionData);
        enqueueSnackbar('Question added successfully', { variant: 'success' });
      }
      
      handleCloseQuestionDialog();
      
      // Refresh the selected bank
      const response = await axios.get(`/api/question-banks/${selectedBank._id}`);
      setSelectedBank(response.data);
      
      // Also update the question banks list
      fetchQuestionBanks();
    } catch (error) {
      console.error('Error saving question:', error);
      enqueueSnackbar('Failed to save question', { variant: 'error' });
      setLoading(false);
    }
  };

  const handleDeleteQuestion = async (questionId) => {
    if (window.confirm('Are you sure you want to delete this question? This action cannot be undone.')) {
      try {
        setLoading(true);
        await axios.delete(`/api/question-banks/${selectedBank._id}/questions/${questionId}`);
        enqueueSnackbar('Question deleted successfully', { variant: 'success' });
        
        // Refresh the selected bank
        const response = await axios.get(`/api/question-banks/${selectedBank._id}`);
        setSelectedBank(response.data);
        
        // Also update the question banks list
        fetchQuestionBanks();
      } catch (error) {
        console.error('Error deleting question:', error);
        enqueueSnackbar('Failed to delete question', { variant: 'error' });
        setLoading(false);
      }
    }
  };

  const handleEditQuestion = (question) => {
    // Open question editor with the selected question
    setQuestionDialogOpen(true);
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'easy':
        return '#4caf50';
      case 'medium':
        return '#ff9800';
      case 'hard':
        return '#f44336';
      case 'mixed':
        return '#2196f3';
      default:
        return '#757575';
    }
  };

  return (
    <div className="question-bank-manager">
      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardHeader 
              title="Question Banks" 
              action={
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<AddIcon />}
                  onClick={() => handleOpenBankDialog()}
                  disabled={loading}
                >
                  New Bank
                </Button>
              }
            />
            <Divider />
            <CardContent>
              {loading && <Typography>Loading...</Typography>}
              
              {!loading && questionBanks.length === 0 && (
                <Typography variant="body2" color="textSecondary">
                  No question banks found. Create your first question bank to get started.
                </Typography>
              )}
              
              {!loading && questionBanks.length > 0 && (
                <List>
                  {questionBanks.map(bank => (
                    <ListItem 
                      key={bank._id} 
                      button 
                      selected={selectedBank && selectedBank._id === bank._id}
                      onClick={() => handleSelectBank(bank)}
                    >
                      <ListItemText 
                        primary={bank.name} 
                        secondary={
                          <>
                            <Chip 
                              size="small" 
                              label={bank.difficulty || 'medium'} 
                              style={{ 
                                backgroundColor: getDifficultyColor(bank.difficulty),
                                color: 'white',
                                marginRight: 8
                              }}
                            />
                            {bank.questions ? `${bank.questions.length} questions` : '0 questions'}
                          </>
                        }
                      />
                      <ListItemSecondaryAction>
                        <IconButton 
                          edge="end" 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenBankDialog(bank);
                          }}
                          size="small"
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton 
                          edge="end" 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteBank(bank._id);
                          }}
                          size="small"
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </ListItemSecondaryAction>
                    </ListItem>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={8}>
          {selectedBank ? (
            <Card>
              <CardHeader 
                title={`${selectedBank.name} (${selectedBank.questions ? selectedBank.questions.length : 0} Questions)`}
                subheader={selectedBank.description}
                action={
                  <Button
                    variant="contained"
                    color="primary"
                    startIcon={<AddIcon />}
                    onClick={handleOpenQuestionDialog}
                    disabled={loading}
                  >
                    Add Question
                  </Button>
                }
              />
              <Divider />
              <CardContent>
                {selectedBank.tags && selectedBank.tags.length > 0 && (
                  <Box mb={2}>
                    {selectedBank.tags.map(tag => (
                      <Chip 
                        key={tag} 
                        label={tag} 
                        size="small" 
                        style={{ margin: '0 4px 4px 0' }}
                      />
                    ))}
                  </Box>
                )}
                
                {(!selectedBank.questions || selectedBank.questions.length === 0) && (
                  <Typography variant="body2" color="textSecondary">
                    No questions in this bank yet. Add your first question to get started.
                  </Typography>
                )}
                
                {selectedBank.questions && selectedBank.questions.length > 0 && (
                  <List>
                    {selectedBank.questions.map((question, index) => (
                      <ListItem key={question._id || index} divider>
                        <ListItemText
                          primary={
                            <Typography dangerouslySetInnerHTML={{ __html: question.questionText }} />
                          }
                          secondary={
                            <Typography variant="caption" color="textSecondary">
                              {question.questionType.replace('_', ' ')}
                              {question.points && ` • ${question.points} points`}
                            </Typography>
                          }
                        />
                        <ListItemSecondaryAction>
                          <IconButton 
                            edge="end" 
                            onClick={() => handleEditQuestion(question)}
                            size="small"
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                          <IconButton 
                            edge="end" 
                            onClick={() => handleDeleteQuestion(question._id)}
                            size="small"
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                          <IconButton 
                            edge="end" 
                            size="small"
                          >
                            <CopyIcon fontSize="small" />
                          </IconButton>
                        </ListItemSecondaryAction>
                      </ListItem>
                    ))}
                  </List>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent>
                <Typography variant="body1" color="textSecondary" align="center">
                  Select a question bank to view and manage its questions
                </Typography>
              </CardContent>
            </Card>
          )}
        </Grid>
      </Grid>

      {/* Question Bank Dialog */}
      <Dialog 
        open={bankDialogOpen} 
        onClose={handleCloseBankDialog}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>{isEditing ? 'Edit Question Bank' : 'Create Question Bank'}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            name="name"
            label="Bank Name"
            type="text"
            fullWidth
            value={bankFormData.name}
            onChange={handleBankFormChange}
            required
          />
          <TextField
            margin="dense"
            name="description"
            label="Description"
            type="text"
            fullWidth
            multiline
            rows={2}
            value={bankFormData.description}
            onChange={handleBankFormChange}
          />
          <TextField
            margin="dense"
            name="category"
            label="Category"
            type="text"
            fullWidth
            value={bankFormData.category}
            onChange={handleBankFormChange}
          />
          <FormControl fullWidth margin="dense">
            <InputLabel>Difficulty</InputLabel>
            <Select
              name="difficulty"
              value={bankFormData.difficulty}
              onChange={handleBankFormChange}
            >
              <MenuItem value="easy">Easy</MenuItem>
              <MenuItem value="medium">Medium</MenuItem>
              <MenuItem value="hard">Hard</MenuItem>
              <MenuItem value="mixed">Mixed</MenuItem>
            </Select>
          </FormControl>
          
          <Box mt={2}>
            <Grid container spacing={1}>
              <Grid item xs={9}>
                <TextField
                  label="Add Tag"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddTag();
                    }
                  }}
                  fullWidth
                />
              </Grid>
              <Grid item xs={3}>
                <Button 
                  variant="contained" 
                  color="primary"
                  onClick={handleAddTag}
                  fullWidth
                  style={{ height: '100%' }}
                >
                  Add
                </Button>
              </Grid>
            </Grid>
            
            <Box mt={1}>
              {bankFormData.tags.map(tag => (
                <Chip
                  key={tag}
                  label={tag}
                  onDelete={() => handleDeleteTag(tag)}
                  style={{ margin: '0 4px 4px 0' }}
                />
              ))}
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseBankDialog} color="default">
            Cancel
          </Button>
          <Button 
            onClick={handleSaveBank} 
            color="primary"
            disabled={!bankFormData.name || loading}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>

      {/* Question Editor Dialog */}
      <Dialog
        open={questionDialogOpen}
        onClose={handleCloseQuestionDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Add Question to Bank</DialogTitle>
        <DialogContent>
          <QuestionEditor 
            onSave={handleSaveQuestion}
            onCancel={handleCloseQuestionDialog}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default QuestionBankManager;
