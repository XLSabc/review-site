// 25　默认值与上次留下的值
#include <iostream>
#include <cstring>
#include <cmath>
using namespace std;
double series(double x,double eps=1e-6){
    int n=1;
    double w=0,t=1;
    while(fabs(t)>=eps){
        w+=t;
        t=t*x/n;
        ++n;
    }
    return w;
}
int tick(){
    static int k=0;
    return ++k;
}
int main(){
    cout<<series(1,0.2)<<" ";
    for(int i=0;i<3;++i) cout<<tick();
    return 0;
}
