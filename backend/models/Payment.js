import mongoose from 'mongoose';

const PaymentSchema = new mongoose.Schema({
  orderId: { type: String, required: true, unique: true },
  paymentId: { type: String },
  signature: { type: String },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  freelancer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true }, // Amount in INR
  status: { 
    type: String, 
    enum: ['pending', 'escrowed', 'released', 'refunded', 'failed'], 
    default: 'pending' 
  }
}, {
  timestamps: true
});

const Payment = mongoose.model('Payment', PaymentSchema);
export default Payment;
