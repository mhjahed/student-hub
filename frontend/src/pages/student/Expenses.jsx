import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiPlus, FiSearch, FiFilter, FiCalendar, FiEdit2,
  FiTrash2, FiMoreVertical, FiDownload, FiChevronLeft, FiChevronRight
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import useExpenseStore from '../../store/expenseStore';
import Button from '../../components/common/Button';
import AddExpenseModal from '../../components/modals/AddExpenseModal';
import './Expenses.scss';

const Expenses = () => {
  const {
    expenses,
    categories,
    pagination,
    isLoading,
    fetchExpenses,
    fetchCategories,
    deleteExpense
  } = useExpenseStore();

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [activeMenu, setActiveMenu] = useState(null);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    const params = { page: currentPage, limit: 10 };
    if (selectedCategory) params.category = selectedCategory;
    fetchExpenses(params);
  }, [fetchExpenses, currentPage, selectedCategory]);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      const result = await deleteExpense(id);
      if (result.success) {
        toast.success('Expense deleted successfully');
      } else {
        toast.error(result.error);
      }
    }
  };

  const handleEdit = (expense) => {
    setEditingExpense(expense);
    setShowAddModal(true);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatAmount = (amount, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency
    }).format(amount);
  };

  const filteredExpenses = expenses.filter(expense =>
    expense.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="expenses-page">
      {/* Header */}
      <div className="expenses-page__header">
        <div className="header-info">
          <h1>Expenses</h1>
          <p>Track and manage your spending</p>
        </div>
        <div className="header-actions">
          <Button variant="outline" icon={FiDownload}>
            Export
          </Button>
          <Button variant="primary" icon={FiPlus} onClick={() => setShowAddModal(true)}>
            Add Expense
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="expenses-page__filters">
        <div className="search-box">
          <FiSearch />
          <input
            type="text"
            placeholder="Search expenses..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => {
            setSelectedCategory(e.target.value);
            setCurrentPage(1);
          }}
          className="category-filter"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat._id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* Expenses Table */}
      <div className="expenses-page__table">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Amount</th>
                <th>Date</th>
                <th>Payment</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i} className="skeleton-row">
                    <td><div className="skeleton"></div></td>
                    <td><div className="skeleton"></div></td>
                    <td><div className="skeleton"></div></td>
                    <td><div className="skeleton"></div></td>
                    <td><div className="skeleton"></div></td>
                    <td><div className="skeleton"></div></td>
                  </tr>
                ))
              ) : filteredExpenses.length === 0 ? (
                <tr>
                  <td colSpan="6" className="empty-state">
                    <span>💰</span>
                    <p>No expenses found</p>
                    <Button variant="primary" icon={FiPlus} onClick={() => setShowAddModal(true)}>
                      Add Your First Expense
                    </Button>
                  </td>
                </tr>
              ) : (
                filteredExpenses.map((expense, index) => (
                  <motion.tr
                    key={expense._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <td>
                      <div className="expense-title">
                        <span className="title">{expense.title}</span>
                        {expense.description && (
                          <span className="description">{expense.description}</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <span
                        className="category-badge"
                        style={{
                          background: `${expense.category?.color}15`,
                          color: expense.category?.color
                        }}
                      >
                        {expense.category?.name}
                      </span>
                    </td>
                    <td className="amount">
                      {formatAmount(expense.amount, expense.currency)}
                    </td>
                    <td className="date">{formatDate(expense.date)}</td>
                    <td>
                      <span className="payment-method">
                        {expense.paymentMethod?.replace('_', ' ')}
                      </span>
                    </td>
                    <td>
                      <div className="actions">
                        <button
                          className="action-btn"
                          onClick={() => setActiveMenu(activeMenu === expense._id ? null : expense._id)}
                        >
                          <FiMoreVertical />
                        </button>
                        <AnimatePresence>
                          {activeMenu === expense._id && (
                            <motion.div
                              className="action-menu"
                              initial={{ opacity: 0, scale: 0.9 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.9 }}
                            >
                              <button onClick={() => handleEdit(expense)}>
                                <FiEdit2 /> Edit
                              </button>
                              <button className="delete" onClick={() => handleDelete(expense._id)}>
                                <FiTrash2 /> Delete
                              </button>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="pagination">
            <button
              className="pagination-btn"
              disabled={!pagination.hasPrevPage}
              onClick={() => setCurrentPage(pagination.prevPage)}
            >
              <FiChevronLeft />
            </button>
            <span className="pagination-info">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <button
              className="pagination-btn"
              disabled={!pagination.hasNextPage}
              onClick={() => setCurrentPage(pagination.nextPage)}
            >
              <FiChevronRight />
            </button>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <AddExpenseModal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setEditingExpense(null);
        }}
        expense={editingExpense}
      />
    </div>
  );
};

export default Expenses;