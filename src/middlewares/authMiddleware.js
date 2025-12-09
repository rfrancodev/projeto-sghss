// const jwt = require('jsonwebtoken');

// function authMiddleware(requiredRoles = []) {
//   return (req, res, next) => {
//     const authHeader = req.headers.authorization;
//     if (!authHeader) return res.status(401).json({ message: 'Token ausente' });
//     const parts = authHeader.split(' ');
//     if (parts.length !== 2) return res.status(401).json({ message: 'Token inválido' });
//     const token = parts[1];
//     try {
//       const payload = jwt.verify(token, process.env.JWT_SECRET);
//       req.user = payload;
//       if (requiredRoles.length && !requiredRoles.includes(payload.role)) {
//         return res.status(403).json({ message: 'Sem permissão' });
//       }
//       next();
//     } catch (err) {
//       return res.status(401).json({ message: 'Token inválido' });
//     }
//   };
// }

// module.exports = authMiddleware;


// module.exports = (rolesAllowed = []) => {
//   return (req, res, next) => {
//     const auth = req.headers.authorization;

//     if (!auth || !auth.startsWith("Bearer "))
//       return res.status(401).json({ message: "Token não informado" });

//     const token = auth.split(" ")[1];

//     try {
//       const decoded = jwt.verify(token, process.env.JWT_SECRET);
//       req.user = decoded;

//       // check roles if provided
//       if (rolesAllowed.length > 0 && !rolesAllowed.includes(decoded.role)) {
//         return res.status(403).json({ message: "Acesso negado" });
//       }

//       next();
//     } catch (err) {
//       return res.status(401).json({ message: "Token inválido" });
//     }
//   };
// };


const jwt = require("jsonwebtoken");

module.exports = (roles = []) => {
  return (req, res, next) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader) return res.status(401).json({ message: "Token não informado" });

      const [, token] = authHeader.split(" ");
      if (!token) return res.status(401).json({ message: "Token inválido" });

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      if (roles.length > 0 && !roles.includes(decoded.role)) {
        return res.status(403).json({ message: "Acesso negado" });
      }

      req.user = decoded;
      next();

    } catch (err) {
      console.log("AUTH ERROR:", err.message);
      return res.status(401).json({ message: "Token inválido" });
    }
  };
};
