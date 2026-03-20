// coordinate model

// class with constructor that takes in x, y, t and sets them
class point {
    constructor(x, y, t) {
        this.x = x;
        this.y = y;
        this.t = t;
    }
}

// exports that class as a module
module.exports = point;