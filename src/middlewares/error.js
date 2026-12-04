function error(err, req, res, next){

    //SI Y'A PAS DE STATUS, ON CONSIDERE QUE C'EST UNE ERREUR INTERNE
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