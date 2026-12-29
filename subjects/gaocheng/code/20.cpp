// 20　同样交换两数，三种传参结果不同
#include <iostream>
#include <cstring>
#include <cmath>
using namespace std;
void byValue(int x,int y){
    int t=x; x=y; y=t;
}
void byRef(int &x,int &y){
    int t=x;
    x=y;
    y=t;
}
void byPtr(int *x,int *y){
    int t=*x;
    *x=*y;
    *y=t;
}
int main(){
    int a=3,b=4;
    byValue(a,b);
    cout<<a<<b;
    byRef(a,b);
    cout<<a<<b;
    byPtr(&a,&b);
    cout<<a<<b;
    return 0;
}
