import React, { useState, useEffect } from 'react';
import {
  Card, CardHeader, CardContent, Typography, Button,
  TextField, Grid, IconButton, Dialog, DialogTitle,
  DialogContent, DialogActions, Chip, Divider,
  List, ListItem, ListItemText, ListItemSecondaryAction,
  FormControl, InputLabel, Select, MenuItem, Box,
  Slider, Switch, FormControlLabel, Tooltip
} from '@material-ui/core';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Settings as SettingsIcon,
  Info as InfoIcon
} from '@material-ui/icons';
import axios from 'axios';
import { useSnackbar } from 'notistack';
import './QuestionBankSelector.css';

const QuestionBankSelector = ({ courseId, quizId, value, onChange, disabled }) => {
  const [questionBanks, setQuestionBanks] = useState([]);
  const [selectedBanks, setSelectedBanks] = useState(value || []);
  const [loading, setLoading] = useState(false);
  const [settingsDialogOpen, setSettingsDialogOpen] = useState(false);
  const [bankSettingsDialogOpen, setBankSettingsDialogOpen] = useState(false);
  const [currentBankSettings, setCurrentBankSettings] = useState(null);
  const [quizSettings, setQuizSettings] = useState({
    useQuestionBanks: false,
    questionBankSettings: {
      preventRepetition: true,
      selectionStrategy: 'random'
    }
  });
  const { enqueueSnackbar } = useSnackbar();

  // Fetch question banks for the course
  useEffect(() => {
    if (courseId) {
      fetchQuestionBanks();
    }
  }, [courseId]);

  // Initialize from value prop
  useEffect(() => {
    if (value) {
      setSelectedBanks(value);
    }
  }, [value]);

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

  const fetchQuizSettings = async () => {
    if (!quizId) return;
    
    try {
      setLoading(true);
      const response = await axios.get(`/api/quizzes/${quizId}`);
      const quiz = response.data;
      
      setQuizSettings({
        useQuestionBanks: quiz.useQuestionBanks || false,
        questionBankSettings: quiz.questionBankSettings || {
          preventRepetition: true,
          selectionStrategy: 'random'
        }
      });
      
      if (quiz.questionBanks && quiz.questionBanks.length > 0) {
        setSelectedBanks(quiz.questionBanks);
      }
      
      setLoading(false);
    } catch (error) {
      console.error('Error fetching quiz settings:', error);
      enqueueSnackbar('Failed to load quiz settings', { variant: 'error' });
      setLoading(false);
    }
  };

  const handleAddBank = (bank) => {
    // Check if already added
    if (selectedBanks.some(b => b.bankId === bank._id)) {
      enqueueSnackbar('This question bank is already added', { variant: 'info' });
      return;
    }
    
    // Add bank with default settings
    const newBank = {
      bankId: bank._id,
      questionsToSelect: Math.min(5, bank.questions ? bank.questions.length : 5),
      difficultyLevel: 'any',
      categories: [],
      tags: []
    };
    
    const updatedBanks = [...selectedBanks, newBank];
    setSelectedBanks(updatedBanks);
    
    // Notify parent component
    if (onChange) {
      onChange(updatedBanks);
    }
  };

  const handleRemoveBank = (bankConfig) => {
    const updatedBanks = selectedBanks.filter(b => b.bankId !== bankConfig.bankId);
    setSelectedBanks(updatedBanks);
    
    // Notify parent component
    if (onChange) {
      onChange(updatedBanks);
    }
  };

  const handleOpenBankSettings = (bankConfig) => {
    setCurrentBankSettings(bankConfig);
    setBankSettingsDialogOpen(true);
  };

  const handleCloseBankSettings = () => {
    setBankSettingsDialogOpen(false);
    setCurrentBankSettings(null);
  };

  const handleSaveBankSettings = () => {
    // Update the bank settings in the selected banks array
    const updatedBanks = selectedBanks.map(bank => 
      bank.bankId === currentBankSettings.bankId ? currentBankSettings : bank
    );
    
    setSelectedBanks(updatedBanks);
    
    // Notify parent component
    if (onChange) {
      onChange(updatedBanks);
    }
    
    handleCloseBankSettings();
  };

  const handleBankSettingChange = (field, value) => {
    setCurrentBankSettings({
      ...currentBankSettings,
      [field]: value
    });
  };

  const handleOpenSettings = () => {
    if (quizId) {
      fetchQuizSettings();
    }
    setSettingsDialogOpen(true);
  };

  const handleCloseSettings = () => {
    setSettingsDialogOpen(false);
  };

  const handleSaveSettings = async () => {
    try {
      setLoading(true);
      
      if (quizId) {
        await axios.put(`/api/quizzes/${quizId}`, {
          useQuestionBanks: quizSettings.useQuestionBanks,
          questionBankSettings: quizSettings.questionBankSettings
        });
        
        enqueueSnackbar('Quiz settings updated successfully', { variant: 'success' });
      }
      
      setLoading(false);
      handleCloseSettings();
    } catch (error) {
      console.error('Error saving quiz settings:', error);
      enqueueSnackbar('Failed to save quiz settings', { variant: 'error' });
      setLoading(false);
    }
  };

  const handleSettingChange = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setQuizSettings({
        ...quizSettings,
        [parent]: {
          ...quizSettings[parent],
          [child]: value
        }
      });
    } else {
      setQuizSettings({
        ...quizSettings,
        [field]: value
      });
    }
  };

  const getBankName = (bankId) => {
    const bank = questionBanks.find(b => b._id === bankId);
    return bank ? bank.name : 'Unknown Bank';
  };

  const getBankQuestionCount = (bankId) => {
    const bank = questionBanks.find(b => b._id === bankId);
    return bank && bank.questions ? bank.questions.length : 0;
  };

  return (
    <div className="question-bank-selector">
      <Card>
        <CardHeader 
          title="Question Banks" 
          action={
            <Button
              variant="outlined"
              color="primary"
              startIcon={<SettingsIcon />}
              onClick={handleOpenSettings}
              disabled={disabled || loading}
            >
              Settings
            </Button>
          }
        />
        <Divider />
        <CardContent>
          <Typography variant="body2" gutterBottom>
            Select question banks to include in this quiz. Questions will be randomly selected from these banks when a student takes the quiz.
          </Typography>
          
          {selectedBanks.length > 0 && (
            <Box mb={3}>
              <Typography variant="subtitle2" gutterBottom>
                Selected Banks
              </Typography>
              <List>
                {selectedBanks.map((bankConfig) => (
                  <ListItem key={bankConfig.bankId} className="selected-bank-item">
                    <ListItemText
                      primary={getBankName(bankConfig.bankId)}
                      secondary={`${bankConfig.questionsToSelect} of ${getBankQuestionCount(bankConfig.bankId)} questions`}
                    />
                    <ListItemSecondaryAction>
                      <IconButton 
                        edge="end" 
                        onClick={() => handleOpenBankSettings(bankConfig)}
                        disabled={disabled}
                        size="small"
                      >
                        <SettingsIcon fontSize="small" />
                      </IconButton>
                      <IconButton 
                        edge="end" 
                        onClick={() => handleRemoveBank(bankConfig)}
                        disabled={disabled}
                        size="small"
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </ListItemSecondaryAction>
                  </ListItem>
                ))}
              </List>
            </Box>
          )}
          
          <Typography variant="subtitle2" gutterBottom>
            Available Banks
          </Typography>
          
          {loading && <Typography variant="body2">Loading...</Typography>}
          
          {!loading && questionBanks.length === 0 && (
            <Typography variant="body2" color="textSecondary">
              No question banks found. Create question banks in the Question Bank Manager.
            </Typography>
          )}
          
          {!loading && questionBanks.length > 0 && (
            <List>
              {questionBanks.map(bank => (
                <ListItem key={bank._id} className="available-bank-item">
                  <ListItemText
                    primary={bank.name}
                    secondary={
                      <>
                        <Chip 
                          size="small" 
                          label={bank.difficulty || 'medium'} 
                          className={`difficulty-${bank.difficulty || 'medium'}`}
                        />
                        {` ${bank.questions ? bank.questions.length : 0} questions`}
                      </>
                    }
                  />
                  <ListItemSecondaryAction>
                    <Button
                      variant="outlined"
                      color="primary"
                      size="small"
                      onClick={() => handleAddBank(bank)}
                      disabled={disabled || selectedBanks.some(b => b.bankId === bank._id)}
                    >
                      Add
                    </Button>
                  </ListItemSecondaryAction>
                </ListItem>
              ))}
            </List>
          )}
        </CardContent>
      </Card>

      {/* Bank Settings Dialog */}
      <Dialog
        open={bankSettingsDialogOpen}
        onClose={handleCloseBankSettings}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Bank Settings</DialogTitle>
        <DialogContent>
          {currentBankSettings && (
            <>
              <Typography variant="subtitle1" gutterBottom>
                {getBankName(currentBankSettings.bankId)}
              </Typography>
              
              <Box mt={2}>
                <Typography id="questions-slider" gutterBottom>
                  Questions to Select: {currentBankSettings.questionsToSelect}
                </Typography>
                <Slider
                  value={currentBankSettings.questionsToSelect}
                  onChange={(e, newValue) => handleBankSettingChange('questionsToSelect', newValue)}
                  aria-labelledby="questions-slider"
                  valueLabelDisplay="auto"
                  step={1}
                  marks
                  min={1}
                  max={Math.max(10, getBankQuestionCount(currentBankSettings.bankId))}
                  disabled={disabled}
                />
              </Box>
              
              <Box mt={3}>
                <FormControl fullWidth margin="dense">
                  <InputLabel>Difficulty Level</InputLabel>
                  <Select
                    value={currentBankSettings.difficultyLevel || 'any'}
                    onChange={(e) => handleBankSettingChange('difficultyLevel', e.target.value)}
                    disabled={disabled}
                  >
                    <MenuItem value="any">Any Difficulty</MenuItem>
                    <MenuItem value="easy">Easy</MenuItem>
                    <MenuItem value="medium">Medium</MenuItem>
                    <MenuItem value="hard">Hard</MenuItem>
                  </Select>
                </FormControl>
              </Box>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseBankSettings} color="default">
            Cancel
          </Button>
          <Button 
            onClick={handleSaveBankSettings} 
            color="primary"
            disabled={disabled || !currentBankSettings}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>

      {/* Quiz Settings Dialog */}
      <Dialog
        open={settingsDialogOpen}
        onClose={handleCloseSettings}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Question Bank Settings</DialogTitle>
        <DialogContent>
          <FormControlLabel
            control={
              <Switch
                checked={quizSettings.useQuestionBanks}
                onChange={(e) => handleSettingChange('useQuestionBanks', e.target.checked)}
                color="primary"
                disabled={disabled}
              />
            }
            label="Use Question Banks"
          />
          
          <Box mt={3}>
            <Typography variant="subtitle2" gutterBottom>
              Question Selection Settings
            </Typography>
            
            <FormControlLabel
              control={
                <Switch
                  checked={quizSettings.questionBankSettings.preventRepetition}
                  onChange={(e) => handleSettingChange('questionBankSettings.preventRepetition', e.target.checked)}
                  color="primary"
                  disabled={disabled || !quizSettings.useQuestionBanks}
                />
              }
              label={
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span>Prevent Question Repetition</span>
                  <Tooltip title="When enabled, the system will try to avoid giving the same questions to a student across multiple attempts">
                    <InfoIcon fontSize="small" style={{ marginLeft: 8, fontSize: 16 }} />
                  </Tooltip>
                </div>
              }
            />
            
            <Box mt={2}>
              <FormControl fullWidth margin="dense">
                <InputLabel>Selection Strategy</InputLabel>
                <Select
                  value={quizSettings.questionBankSettings.selectionStrategy}
                  onChange={(e) => handleSettingChange('questionBankSettings.selectionStrategy', e.target.value)}
                  disabled={disabled || !quizSettings.useQuestionBanks}
                >
                  <MenuItem value="random">Random Selection</MenuItem>
                  <MenuItem value="difficulty_balanced">Balanced by Difficulty</MenuItem>
                  <MenuItem value="category_balanced">Balanced by Category</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseSettings} color="default">
            Cancel
          </Button>
          <Button 
            onClick={handleSaveSettings} 
            color="primary"
            disabled={disabled || loading}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default QuestionBankSelector;
