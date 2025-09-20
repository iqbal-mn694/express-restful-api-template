const supabase = require("../supabase/server");

exports.auth = async (req, res, next) => {
  const token = req.headers.authorization?.split('Bearer ')[1];

  if(!token) {
    return res.status(401).json({ error: 'Unauthorized'});
  }

  const { data: { user }, error } = await supabase.auth.getUser(token);

  if(!user || error){
    return res.status(401).json({ error: 'Invalid token' });
  }

  req.user = user;
  next();
}