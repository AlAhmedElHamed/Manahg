import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  TablePagination, TableSortLabel, Paper, Chip, IconButton, 
  TextField, InputAdornment, Button, Menu, MenuItem
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';

// Component to display tenant data in a table
const TenantTable = ({ tenants, onEdit, onDelete, onViewDetails }) => {
  const { t } = useTranslation('tenants');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [orderBy, setOrderBy] = useState('name');
  const [order, setOrder] = useState('asc');
  const [searchTerm, setSearchTerm] = useState('');
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedTenantId, setSelectedTenantId] = useState(null);
  
  // Handle sort request
  const handleRequestSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };
  
  // Handle page change
  const handleChangePage = (_, newPage) => {
    setPage(newPage);
  };
  
  // Handle rows per page change
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };
  
  // Handle search input change
  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
    setPage(0);
  };
  
  // Handle menu open
  const handleMenuOpen = (event, tenantId) => {
    setAnchorEl(event.currentTarget);
    setSelectedTenantId(tenantId);
  };
  
  // Handle menu close
  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedTenantId(null);
  };
  
  // Handle edit action
  const handleEdit = () => {
    onEdit(selectedTenantId);
    handleMenuClose();
  };
  
  // Handle delete action
  const handleDelete = () => {
    onDelete(selectedTenantId);
    handleMenuClose();
  };
  
  // Handle view details action
  const handleViewDetails = () => {
    onViewDetails(selectedTenantId);
    handleMenuClose();
  };
  
  // Filter tenants based on search term
  const filteredTenants = tenants.filter((tenant) => {
    return (
      tenant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tenant.domain.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tenant.industry.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tenant.region.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });
  
  // Sort tenants based on orderBy and order
  const sortedTenants = filteredTenants.sort((a, b) => {
    if (order === 'asc') {
      return a[orderBy] < b[orderBy] ? -1 : 1;
    } else {
      return a[orderBy] > b[orderBy] ? -1 : 1;
    }
  });
  
  // Paginate tenants
  const paginatedTenants = sortedTenants.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );
  
  // Get status color based on tenant status
  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'inactive':
        return 'default';
      case 'suspended':
        return 'error';
      case 'pending':
        return 'warning';
      default:
        return 'default';
    }
  };
  
  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <TextField
          variant="outlined"
          size="small"
          placeholder={t('saas.tenants.searchTenants')}
          value={searchTerm}
          onChange={handleSearchChange}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
          sx={{ width: 300 }}
        />
        <Box>
          <Button
            variant="outlined"
            startIcon={<FilterListIcon />}
            sx={{ mr: 1 }}
          >
            {t('saas.tenants.filter')}
          </Button>
          <Button
            variant="contained"
            color="primary"
          >
            {t('saas.tenants.addTenant')}
          </Button>
        </Box>
      </Box>
      
      <TableContainer component={Paper}>
        <Table sx={{ minWidth: 650 }} aria-label="tenants table">
          <TableHead>
            <TableRow>
              <TableCell>
                <TableSortLabel
                  active={orderBy === 'name'}
                  direction={orderBy === 'name' ? order : 'asc'}
                  onClick={() => handleRequestSort('name')}
                >
                  {t('saas.tenants.name')}
                </TableSortLabel>
              </TableCell>
              <TableCell>
                <TableSortLabel
                  active={orderBy === 'domain'}
                  direction={orderBy === 'domain' ? order : 'asc'}
                  onClick={() => handleRequestSort('domain')}
                >
                  {t('saas.tenants.domain')}
                </TableSortLabel>
              </TableCell>
              <TableCell>
                <TableSortLabel
                  active={orderBy === 'plan'}
                  direction={orderBy === 'plan' ? order : 'asc'}
                  onClick={() => handleRequestSort('plan')}
                >
                  {t('saas.tenants.plan')}
                </TableSortLabel>
              </TableCell>
              <TableCell>
                <TableSortLabel
                  active={orderBy === 'status'}
                  direction={orderBy === 'status' ? order : 'asc'}
                  onClick={() => handleRequestSort('status')}
                >
                  {t('saas.tenants.status')}
                </TableSortLabel>
              </TableCell>
              <TableCell>
                <TableSortLabel
                  active={orderBy === 'users'}
                  direction={orderBy === 'users' ? order : 'asc'}
                  onClick={() => handleRequestSort('users')}
                >
                  {t('saas.tenants.users')}
                </TableSortLabel>
              </TableCell>
              <TableCell>
                <TableSortLabel
                  active={orderBy === 'courses'}
                  direction={orderBy === 'courses' ? order : 'asc'}
                  onClick={() => handleRequestSort('courses')}
                >
                  {t('saas.tenants.courses')}
                </TableSortLabel>
              </TableCell>
              <TableCell>
                <TableSortLabel
                  active={orderBy === 'industry'}
                  direction={orderBy === 'industry' ? order : 'asc'}
                  onClick={() => handleRequestSort('industry')}
                >
                  {t('saas.tenants.industry')}
                </TableSortLabel>
              </TableCell>
              <TableCell>
                <TableSortLabel
                  active={orderBy === 'region'}
                  direction={orderBy === 'region' ? order : 'asc'}
                  onClick={() => handleRequestSort('region')}
                >
                  {t('saas.tenants.region')}
                </TableSortLabel>
              </TableCell>
              <TableCell>
                <TableSortLabel
                  active={orderBy === 'createdAt'}
                  direction={orderBy === 'createdAt' ? order : 'asc'}
                  onClick={() => handleRequestSort('createdAt')}
                >
                  {t('saas.tenants.created')}
                </TableSortLabel>
              </TableCell>
              <TableCell align="right">{t('saas.tenants.actions')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedTenants.map((tenant) => (
              <TableRow key={tenant.id} hover>
                <TableCell>{tenant.name}</TableCell>
                <TableCell>{tenant.domain}</TableCell>
                <TableCell>{tenant.plan}</TableCell>
                <TableCell>
                  <Chip
                    label={t(`saas.tenants.${tenant.status}`)}
                    color={getStatusColor(tenant.status)}
                    size="small"
                  />
                </TableCell>
                <TableCell>{tenant.users}</TableCell>
                <TableCell>{tenant.courses}</TableCell>
                <TableCell>{tenant.industry}</TableCell>
                <TableCell>{tenant.region}</TableCell>
                <TableCell>{new Date(tenant.createdAt).toLocaleDateString()}</TableCell>
                <TableCell align="right">
                  <IconButton
                    size="small"
                    onClick={(event) => handleMenuOpen(event, tenant.id)}
                  >
                    <MoreVertIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      
      <TablePagination
        rowsPerPageOptions={[5, 10, 25]}
        component="div"
        count={filteredTenants.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />
      
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleViewDetails}>
          {t('saas.tenants.viewDetails')}
        </MenuItem>
        <MenuItem onClick={handleEdit}>
          <EditIcon fontSize="small" sx={{ mr: 1 }} />
          {t('saas.tenants.edit')}
        </MenuItem>
        <MenuItem onClick={handleDelete}>
          <DeleteIcon fontSize="small" sx={{ mr: 1 }} />
          {t('saas.tenants.delete')}
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default TenantTable;
