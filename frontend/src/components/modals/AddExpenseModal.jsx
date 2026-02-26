import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { FiX, FiDollarSign, FiCalendar } from 'react-icons/fi';
import toast from 'react-hot-toast';
import useExpenseStore from '../../store/expenseStore';
import Button from '../common/Button';
import './AddExpenseModal.scss';

const schema = yup.object({
  title: yup.string().required('Title is required').max(100),
  amount: yup.number().required('Amount is required').positive('Amount must be positive'),
  category: yup.string().required('Category is required'),
  date: yup.date().required('Date is required'),
  paymentMethod: yup.string().required('Payment method is required'),
  description: yup.string().max(500)
});

const AddExpenseModal = ({ isOpen, onClose, expense = null }) => {
  const { categories, addExpense, updateExpense, isLoading, fetchCategories } = useExpenseStore();
  const isEditing = !!expense;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      title: '',
      amount: '',
      category: '',
      date: new Date().toISOString().split('T')[0],
      paymentMethod: 'cash',
      description: ''
    }
  });

  useEffect(() => {
    if (categories.length === 0) {
      fetchCategories();
    }
  }, [categories.length, fetchCategories]);

  useEffect(() => {
    if (expense) {
      reset({
        title: expense.title,
        amount: expense.amount,
        category: expense.category?._id || expense.category,
        date: new Date(expense.date).toISOString().split('T')[0],
        paymentMethod: expense.paymentMethod || 'cash',
        description: expense.description || ''
      });
    } else {
      reset({
        title: '',
        amount: '',
        category: '',
        date: new Date().toISOString().split('T')[0],
        paymentMethod: 'cash',
        description: ''
      });
    }
  }, [expense, reset]);

  const onSubmit = async (data) => {
    try {
      let result;
      if (isEditing) {
        result = await updateExpense(expense._id, data);
      } else {
        result = await addExpense(data);
      }

      if (result.success) {
        toast.success(isEditing ? 'Expense updated!' : 'Expense added!');
        onClose();
        reset();
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      toast.error('Something went wrong');
    }
  };

  const paymentMethods = [
    { value: 'cash', label: 'Cash' },
    { value: 'credit_card', label: 'Credit Card' },
    { value: 'debit_card', label: 'Debit Card' },
    { value: 'bank_transfer', label: 'Bank Transfer' },
    { value: 'mobile_payment', label: 'Mobile Payment' },
    { value: 'other', label: 'Other' }
  ];

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="modal-overlay" onClick={onClose}>
        <motion.div
          className="modal-content"
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="modal-header">
            <h2>{isEditing ? 'Edit Expense' : 'Add New Expense'}</h2>
            <button className="close-btn" onClick={onClose}>
              <FiX />
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="modal-form">
            <div className="form-group">
              <label>Title *</label>
              <input
                type="text"
                placeholder="e.g., Grocery shopping"
                {...register('title')}
                className={errors.title ? 'error' : ''}
              />
              {errors.title && <span className="error-msg">{errors.title.message}</span>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Amount *</label>
                <div className="input-with-icon">
                  <FiDollarSign />
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    {...register('amount')}
                    className={errors.amount ? 'error' : ''}
                  />
                </div>
                {errors.amount && <span className="error-msg">{errors.amount.message}</span>}
              </div>

              <div className="form-group">
                <label>Date *</label>
                <div className="input-with-icon">
                  <FiCalendar />
                  <input
                    type="date"
                    {...register('date')}
                    className={errors.date ? 'error' : ''}
                  />
                </div>
                {errors.date && <span className="error-msg">{errors.date.message}</span>}
              </div>
            </div>

            <div className="form-group">
              <label>Category *</label>
              <select {...register('category')} className={errors.category ? 'error' : ''}>
                <option value="">Select a category</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {errors.category && <span className="error-msg">{errors.category.message}</span>}
            </div>

            <div className="form-group">
              <label>Payment Method *</label>
              <select {...register('paymentMethod')}>
                {paymentMethods.map((method) => (
                  <option key={method.value} value={method.value}>
                    {method.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Description (Optional)</label>
              <textarea
                placeholder="Add any notes..."
                rows={3}
                {...register('description')}
              />
            </div>

            <div className="modal-actions">
              <Button type="button" variant="secondary" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" loading={isLoading}>
                {isEditing ? 'Update Expense' : 'Add Expense'}
              </Button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default AddExpenseModal;