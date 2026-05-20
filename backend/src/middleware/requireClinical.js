function requireClinical(req, res, next) {
  if (req.user.role !== 'admin' && req.user.role !== 'clinician') {
    return res.status(403).json({ message: 'Forbidden' });
  }
  next();
}

module.exports = requireClinical;
