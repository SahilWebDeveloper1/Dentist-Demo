import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import crypto from "crypto";

export const USER_ROLES = Object.freeze({
    ADMIN: "admin",
    RECEPTIONIST: "receptionist"
});

const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_TIME_MS = 15 * 60 * 1000;

const userSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: [true, "Full name is required"],
        trim: true,
        minlength: [2, "Full name must be at least 2 characters"],
        maxlength: [80, "Full name cannot exceed 80 characters"],
    },
    email: {
        type: String,
        required: [true, "Email address is required"],
        unique: true,
        lowercase: true,
        trim: true,
        match: [
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            "Please provide a valid email address",
        ],
    },
    phone: {
        type: String,
        trim: true,
        unique: true,
        minlength: [10, "Phone number must be 8 characters"],
        maxlength: [10, "Phone number must be 8 characters"],
    },
    password: {
        type: String,
        required: [true, "Password is required"],
        minlength: [6, "Password must be at least 6 characters"],
        select: false,
    },
    role: {
        type: String,
        enum: {
            values: Object.values(USER_ROLES),
            message: "Invalid role: {VALUE}",
        },
        default: USER_ROLES.RECEPTIONIST,
        index: true,
    },
    failedLoginAttempts: {
        type: Number,
        default: 0,
        select: false,
    },
    lockUntil: {
        type: Date,
        default: null,
        select: false,
    },
    passwordResetTokenHash: {
        type: String,
        select: false,
    },
    passwordResetExpires: {
        type: Date,
        select: false,
    },
    lastLoginAt: {
        type: Date,
    },
},
    {
        timestamps: true,
    }
);

// Hash password before saving (Mongoose 9 async hook)
userSchema.pre("save", async function () {
    if (!this.isModified("password")) return;

    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);

    if (!this.isNew) {
        this.passwordChangedAt = new Date(Date.now() - 1000);
    }
});

// Compare candidate password against stored hash
userSchema.methods.comparePassword = async function (candidatePassword) {
    if (!this.password) return false;
    return bcrypt.compare(candidatePassword, this.password);
};

// Check if account is temporarily locked due to failed logins
userSchema.methods.isLocked = function () {
    return Boolean(this.lockUntil && this.lockUntil.getTime() > Date.now());
};

// Record failed login attempt and lock account after MAX_LOGIN_ATTEMPTS
userSchema.methods.incrementLoginAttempts = async function () {
    if (this.lockUntil && this.lockUntil.getTime() < Date.now()) {
        this.failedLoginAttempts = 1;
        this.lockUntil = null;
    } else {
        this.failedLoginAttempts = (this.failedLoginAttempts || 0) + 1;
        if (this.failedLoginAttempts >= MAX_LOGIN_ATTEMPTS) {
            this.lockUntil = new Date(Date.now() + LOCK_TIME_MS);
        }
    }
    await this.save({ validateBeforeSave: false });
};

// Reset lock counters on successful login
userSchema.methods.resetLoginAttempts = async function (ipAddress = null) {
    this.failedLoginAttempts = 0;
    this.lockUntil = null;
    this.lastLoginAt = new Date();
    if (ipAddress) this.lastLoginIp = ipAddress;
    await this.save({ validateBeforeSave: false });
};

// Check if password was changed after a JWT was issued
userSchema.methods.changedPasswordAfter = function (jwtIssuedAtSeconds) {
    if (!this.passwordChangedAt) return false;
    const changedTimestamp = Math.floor(this.passwordChangedAt.getTime() / 1000);
    return changedTimestamp > jwtIssuedAtSeconds;
};

// Generate a short-lived password reset token (store only SHA-256 hash in DB)
userSchema.methods.createPasswordResetToken = function () {
    const rawToken = crypto.randomBytes(32).toString("hex");
    this.passwordResetTokenHash = crypto
        .createHash("sha256")
        .update(rawToken)
        .digest("hex");
    this.passwordResetExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 mins
    return rawToken;
};

const User = mongoose.model("User", userSchema);

export default User;