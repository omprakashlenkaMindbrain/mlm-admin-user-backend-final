import bcrypt from "bcrypt";
import config from "config";
import mongoose from "mongoose";

export interface UserDocument extends mongoose.Document {
// <

  email: string;
  mobno: string;
  name: string;
  password: string;
  memId: string;
  trackingId?: string | null;      // Upline parent ID
  referralCount: number;

  leftLeg?: string | null;
  rightLeg?: string | null;

  // NEW FIELDS
  // referrerId?: mongoose.Types.ObjectId | null;   // Placement referrer (left/right)
  // sponsorId?: mongoose.Types.ObjectId | null;    // Direct sponsor

  // referralIncome: number;
  // sponsorIncome: number;

  // bv: number;         // Personal BV
  // totalBV: number;    // BV including downline

  createdAt: Date;
  updatedAt: Date;

  comparePassword(candidatePassword: string): Promise<boolean>;
}

const userSchema = new mongoose.Schema<UserDocument>(
  {
    
    email: { type: String, required: true, unique: true },
    mobno: { type: String, required: true },
    name: { type: String, required: true },
    password: { type: String, required: true },

    memId: { type: String, required: true, default: null },
    trackingId: { type: String, default: null }, // upline

    referralCount: { type: Number, default: 0 },

    // BINARY TREE
leftLeg: {
      type: String,
      ref: "User",
      match: /^BLO\d+$/,
      default: null,
        validate: {
    validator: function (v: string | null) {
      if (v === null) return true;
      return /^BLO\d+$/.test(v);
    },
    message: "Invalid id format. Expected BLO + digits (e.g., BLO0001)"
  }
    },
    rightLeg: {
      type: String,
      ref: "User",
      match: /^BLO\d+$/,
        validate: {
    validator: function (v: string | null) {
      if (v === null) return true;
      return /^BLO\d+$/.test(v);
    },
    message: "Invalid id format. Expected BLO + digits (e.g., BLO0001)"
  },
      default: null,
    },
  

    // NEW FIELDS
    // referrerId: {
    //   type: mongoose.Schema.Types.ObjectId,
    //   ref: "User",
    //   default: null,
    // },

    // sponsorId: {
    //   type: mongoose.Schema.Types.ObjectId,
    //   ref: "User",
    //   default: null,
    // },

    // referralIncome: { type: Number, default: 0 },
    // sponsorIncome: { type: Number, default: 0 },

    // bv: { type: Number, default: 0 },
    // totalBV: {type:Number,default: 0 },
  },
  {
    timestamps: true,
  }
);

export interface DownlineNode {
  memId: string;
  name: string;
  leftLeg: DownlineNode | null;
  rightLeg: DownlineNode | null;
}

// PASSWORD HASHING
userSchema.pre("save", async function hashPassword(next) {
  let user = this as UserDocument;

  if (!user.isModified("password")) {
    return next();
  }

  const salt = await bcrypt.genSalt(config.get<number>("saltWorkFactor"));
  const hash = await bcrypt.hash(user.password, salt);

  user.password = hash;
  return next();
});


// COMPARE PASSWORD METHOD
userSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  const user = this as UserDocument;
  return bcrypt.compare(candidatePassword, user.password).catch(() => false);
};

const UserModel = mongoose.model("User", userSchema);
export default UserModel;