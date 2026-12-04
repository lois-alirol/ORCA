function error(err, req, res, next){

    //Si y'a pas de status, on considère que c'est une erreur interne
    if  (!err.status){
        err.status = 500;
    }

    if (!err.message){
        err.message = "Il y a une erreur."
    }

    res.status(err.status).render("error/error", {
        message: err.message,
        status: err.status
    })
}
module.exports = error;